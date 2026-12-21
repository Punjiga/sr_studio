(() => {
  const toggle = document.getElementById('menu-toggle');
  const links = document.getElementById('nav-links');

  if (toggle && links) {
    document.documentElement.classList.add('nav-enhanced');
    toggle.hidden = false;

    function setMenu(open, returnFocus = false) {
      links.classList.toggle('open', open);
      toggle.setAttribute('aria-expanded', String(open));
      toggle.setAttribute('aria-label', open ? 'Cerrar menú' : 'Abrir menú');
      if (returnFocus) toggle.focus();
    }

    toggle.addEventListener('click', (event) => {
      const open = !links.classList.contains('open');
      setMenu(open);
      if (open && event.detail === 0) links.querySelector('a').focus();
    });
    links.addEventListener('click', (event) => {
      if (event.target.closest('a')) setMenu(false);
    });
    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && links.classList.contains('open')) setMenu(false, true);
    });
    document.addEventListener('click', (event) => {
      if (!event.target.closest('.nav') && links.classList.contains('open')) setMenu(false);
    });
    const desktop = window.matchMedia('(min-width: 801px)');
    desktop.addEventListener('change', () => setMenu(false));
  }

  const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
  if (!motion.matches && 'IntersectionObserver' in window) {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.08 });
    document.querySelectorAll('.reveal').forEach((element) => observer.observe(element));
  }

  const year = document.getElementById('current-year');
  if (year) year.textContent = String(new Date().getFullYear());

  const form = document.getElementById('brief-form');
  if (!form) return;

  const panel = document.getElementById('contact-form-panel');
  if (panel) panel.hidden = false;
  const select = form.querySelector('#tipo');

  document.querySelectorAll('[data-plan]').forEach((link) => {
    link.addEventListener('click', () => {
      if (Array.from(select.options).some((option) => option.value === link.dataset.plan)) {
        select.value = link.dataset.plan;
      }
    });
  });

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    const nombre = form.querySelector('#nombre').value.trim();
    const negocio = form.querySelector('#negocio').value.trim();
    const detalle = form.querySelector('#detalle').value.trim();
    const mensaje = ['Hola, Steven. Soy ' + nombre + ', de ' + negocio + '.', 'Me interesa: ' + select.value + '.', detalle || 'Me gustaría conversar sobre mi proyecto.'].join('\n\n');
    const url = 'https://wa.me/50689862668?text=' + encodeURIComponent(mensaje);
    const whatsappLink = document.createElement('a');
    whatsappLink.href = url;
    whatsappLink.target = '_blank';
    whatsappLink.rel = 'noopener noreferrer';
    whatsappLink.textContent = 'Abrir WhatsApp en otra pestaña';
    document.getElementById('form-feedback').replaceChildren('Tu mensaje está listo. ', whatsappLink);
    whatsappLink.click();
  });
})();
