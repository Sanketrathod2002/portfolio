(() => {
  'use strict';
  const menu = document.querySelector('.menu-toggle');
  const nav = document.querySelector('#navigation');
  function closeMenu() {
    nav.classList.remove('open');
    menu.setAttribute('aria-expanded', 'false');
    menu.textContent = 'Menu';
  }
  menu.addEventListener('click', () => {
    const open = nav.classList.toggle('open');
    menu.setAttribute('aria-expanded', String(open));
    menu.textContent = open ? 'Close' : 'Menu';
  });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && nav.classList.contains('open')) {
      closeMenu(); menu.focus();
    }
  });
  function dismissMenu(event) {
    if (nav.classList.contains('open') && !event.target.closest('.header')) closeMenu();
  }
  document.addEventListener('click', dismissMenu);
  document.addEventListener('focusin', dismissMenu);
  matchMedia('(min-width: 951px)').addEventListener('change', e => { if (e.matches) closeMenu(); });

  const motion = document.querySelector('.motion-toggle');
  let paused = matchMedia('(prefers-reduced-motion: reduce)').matches;
  try { if (localStorage.getItem('portfolio-motion') === 'paused') paused = true; } catch (_) { /* Storage is optional. */ }
  function applyMotion() {
    document.documentElement.classList.toggle('motion-paused', paused);
    motion.setAttribute('aria-pressed', String(paused));
    motion.textContent = paused ? 'Enable motion' : 'Pause motion';
  }
  applyMotion();
  motion.addEventListener('click', () => {
    paused = !paused; applyMotion();
    try { localStorage.setItem('portfolio-motion', paused ? 'paused' : 'enabled'); } catch (_) { /* File previews may disable storage. */ }
  });

  const filterRoot = document.querySelector('[data-filter-root]');
  if (filterRoot) {
    const search = filterRoot.querySelector('#filter-search');
    const buttons = [...filterRoot.querySelectorAll('[data-filter]')];
    const items = [...filterRoot.querySelectorAll('.filter-item')];
    const result = filterRoot.querySelector('#result-count');
    const empty = filterRoot.querySelector('#empty-state');
    let category = 'All';
    const noun = document.querySelector('.cert-grid') ? 'credentials' : 'projects';
    function update() {
      const query = search.value.trim().toLowerCase();
      let visible = 0;
      items.forEach(item => {
        const matches = (category === 'All' || category === item.dataset.category) && item.dataset.search.includes(query);
        item.hidden = !matches;
        if (matches) visible++;
      });
      buttons.forEach(button => button.setAttribute('aria-pressed', String(button.dataset.filter === category)));
      result.textContent = `${visible} of ${items.length} ${noun}`;
      empty.hidden = visible !== 0;
    }
    buttons.forEach(button => button.addEventListener('click', () => { category = button.dataset.filter; update(); }));
    search.addEventListener('input', update);
    filterRoot.querySelector('#reset-filters').addEventListener('click', () => { category = 'All'; search.value = ''; update(); search.focus(); });
    update();
  }

  const dialog = document.querySelector('#certificate-dialog');
  const image = document.querySelector('#dialog-image');
  let opener;
  document.querySelectorAll('[data-preview]').forEach(button => button.addEventListener('click', () => {
    opener = button;
    image.src = button.dataset.preview;
    image.alt = button.dataset.title;
    document.querySelector('#dialog-title').textContent = button.dataset.title;
    document.querySelector('#dialog-meta').textContent = button.dataset.meta || '';
    document.querySelector('#dialog-download').href = button.dataset.preview;
    dialog.showModal();
    document.body.style.overflow = 'hidden';
  }));
  dialog.querySelector('.close-dialog').addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', event => {
    const box = dialog.getBoundingClientRect();
    if (event.target === dialog && (event.clientX < box.left || event.clientX > box.right || event.clientY < box.top || event.clientY > box.bottom)) dialog.close();
  });
  dialog.addEventListener('close', () => {
    document.body.style.overflow = '';
    image.removeAttribute('src');
    if (opener) opener.focus();
  });

  const form = document.querySelector('#contact-form');
  if (form) {
    form.hidden = false;
    const {topic,service,deadline} = form.elements;
    const params = new URLSearchParams(location.search);
    for (const field of [topic,service]) {
      const value = params.get(field.name);
      if (value && [...field.options].some(o => o.value === value)) field.value = value;
    }
    const scope = document.querySelector('#scope');
    const preview = document.querySelector('#draft-preview');
    const today = new Date();
    deadline.min = new Date(today - today.getTimezoneOffset()*60000).toISOString().slice(0,10);
    function adjust() {
      scope.hidden = !['quote','consult','demo'].includes(topic.value);
      for (const el of scope.querySelectorAll('input,select')) el.disabled = scope.hidden;
      document.querySelector('[for="message"]').textContent = scope.hidden ? 'Your message' : 'Project requirements';
      form.elements.message.placeholder = ({
        career:'Role, location, team and interview times…',feedback:'Which project did we work on? What changed for your team?',
        demo:'Which product or feature would you like to see?',consult:'What would you like to discuss? Suggest a time and time zone…',
        quote:'What should the finished project help you do?'
      })[topic.value] || 'How can I help?';
    }
    adjust();
    topic.addEventListener('change', adjust);
    let draft = '';
    const status = document.querySelector('#form-status');
    const fallback = document.querySelector('#email-fallback');
    form.addEventListener('input', () => {
      fallback.hidden = preview.hidden = true;
      status.textContent = '';
    });
    form.addEventListener('submit', event => {
      event.preventDefault();
      if (!form.reportValidity()) return;
      const data = new FormData(form);
      const name = data.get('name').trim();
      const message = data.get('message').trim();
      if (!name || !message) {
        status.textContent = 'Please enter your name and a message.';
        form.elements[!name ? 'name' : 'message'].focus();
        return;
      }
      const subject = topic.selectedOptions[0].text;
      const lines = [subject];
      if (!scope.hidden && service.value) lines.push('Service: ' + service.selectedOptions[0].text);
      for (const [key,label] of [['company','Organization'],['budget','Budget'],['deadline','Target date']]) {
        if (data.get(key)?.trim()) lines.push(label + ': ' + data.get(key).trim());
      }
      const signature = [name,data.get('email').trim(),data.get('mobile').trim()].filter(Boolean);
      draft = ['Hi Sanket,',lines.join('\n'),message,signature.join('\n')].join('\n\n');
      preview.value = draft;
      preview.hidden = false;
      const whatsapp = event.submitter?.value === 'whatsapp';
      const destination = whatsapp
        ? 'https://wa.me/917020178679?text=' + encodeURIComponent(draft)
        : 'mailto:sanketrathod059@gmail.com?subject=' + encodeURIComponent(subject + ' — ' + name)
          + '&body=' + encodeURIComponent(draft.replace(/\n/g, '\r\n'));
      fallback.hidden = false;
      status.textContent = 'Your draft is ready. If the app does not open, use Copy message.';
      window.location.assign(destination);
    });
    document.querySelector('#copy-message').addEventListener('click', async () => {
      try {
        if (navigator.clipboard && window.isSecureContext) await navigator.clipboard.writeText(draft);
        else {
          const area = document.createElement('textarea');
          area.value = draft; area.style.position = 'fixed'; area.style.opacity = '0';
          document.body.append(area); area.select();
          const copied = document.execCommand('copy'); area.remove();
          if (!copied) throw new Error('Clipboard unavailable');
        }
        status.textContent = 'Message copied. Paste it into your email or WhatsApp chat.';
      } catch (_) { status.textContent = 'Copy is unavailable in this browser. You can select your message above and email it directly.'; }
    });
  }
})();
