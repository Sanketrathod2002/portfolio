(() => {
  const root = document.documentElement;
  const preference = matchMedia('(prefers-reduced-motion: reduce)');
  const paused = () => preference.matches || root.classList.contains('motion-paused');
  const metricFrames = new Map();
  function displayCount(el, value) {
    const total = Number(el.dataset.total);
    if (el.textContent !== String(value)) el.textContent = String(value);
    el.closest('li').style.setProperty('--growth', total ? value / total : 0);
  }
  const finishCounters = () => {
    for (const [el, frame] of metricFrames) {
      cancelAnimationFrame(frame);
      displayCount(el, Number(el.dataset.total));
    }
    metricFrames.clear();
  };
  const observer = new IntersectionObserver(entries => {
    for (const {target, isIntersecting} of entries) {
      if (!isIntersecting) continue;
      observer.unobserve(target);
      if (paused() || Number(target.dataset.total) === 0) continue;
      const start = performance.now();
      function advance(now) {
        const progress = Math.min(1, (now - start) / 7000);
        displayCount(target, Math.floor(Number(target.dataset.total) * (1 - Math.cos(Math.PI * progress)) / 2));
        if (progress < 1 && !paused()) metricFrames.set(target, requestAnimationFrame(advance));
        else { displayCount(target, Number(target.dataset.total)); metricFrames.delete(target); }
      }
      advance(start);
    }
  }, {threshold:.5});
  document.querySelectorAll('[data-total]').forEach(el => observer.observe(el));
  for (const panel of document.querySelectorAll('.portfolio-totals')) {
    const control = panel.querySelector('.chart-switch');
    const chart = panel.querySelector('.metrics-chart');
    control.hidden = false;
    control.addEventListener('click', event => {
      const button = event.target.closest('[data-layout]');
      if (!button) return;
      chart.dataset.view = button.dataset.layout;
      for (const option of control.querySelectorAll('button')) {
        option.setAttribute('aria-pressed', String(option === button));
      }
    });
  }
  const scrollProgress = () => {
    const distance = root.scrollHeight - innerHeight;
    root.style.setProperty('--read', distance > 0 ? Math.min(1,scrollY/distance) : 0);
  };
  addEventListener('scroll',scrollProgress,{passive:true});
  addEventListener('resize',scrollProgress);
  scrollProgress();
  // Move presentation layers only on devices with a precise pointing input.
  const finePointer = matchMedia('(hover: hover) and (pointer: fine)');
  const layers = document.querySelectorAll('.portrait-board,.feature-card,.project-visual,.report-snap,.recognition figure,.award-photos figure');
  function resetLayer(layer) {
    layer.style.removeProperty('--lean-x');
    layer.style.removeProperty('--lean-y');
    layer.style.removeProperty('--pan-x');
    layer.style.removeProperty('--pan-y');
  }
  for (const layer of layers) {
    layer.addEventListener('pointermove', event => {
      if (paused() || !finePointer.matches || event.pointerType === 'touch') return;
      const box = layer.getBoundingClientRect();
      const x = Math.max(-1, Math.min(1, 2 * (event.clientX - box.left) / box.width - 1));
      const y = Math.max(-1, Math.min(1, 2 * (event.clientY - box.top) / box.height - 1));
      layer.style.setProperty('--lean-x', (-4*y).toFixed(2)+'deg');
      layer.style.setProperty('--lean-y', (5*x).toFixed(2)+'deg');
      layer.style.setProperty('--pan-x', (8*x).toFixed(2)+'px');
      layer.style.setProperty('--pan-y', (6*y).toFixed(2)+'px');
    });
    layer.addEventListener('pointerleave', () => resetLayer(layer));
  }
  const onPreferenceChange = () => { if (paused()) finishCounters(); };
  new MutationObserver(onPreferenceChange).observe(root, {attributes:true, attributeFilter:['class']});
  preference.addEventListener('change', onPreferenceChange);
})();
