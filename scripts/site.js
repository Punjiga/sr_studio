(() => {
  const english = document.documentElement.lang.startsWith('en');
  const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const desktop = window.matchMedia('(min-width: 801px)');
  const toggle = document.getElementById('menu-toggle');
  const links = document.getElementById('nav-links');

  if (toggle && links) {
    document.documentElement.classList.add('nav-enhanced');
    toggle.hidden = false;

    function setMenu(open, returnFocus = false) {
      links.classList.toggle('open', open);
      links.inert = !desktop.matches && !open;
      toggle.setAttribute('aria-expanded', String(open));
      toggle.setAttribute('aria-label', english ? (open ? 'Close menu' : 'Open menu') : (open ? 'Cerrar menú' : 'Abrir menú'));
      if (returnFocus) toggle.focus();
    }

    setMenu(false);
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
    desktop.addEventListener('change', () => setMenu(false));
  }

  const intro = document.querySelector('.studio-intro');
  const root = document.documentElement;

  if (intro && root.classList.contains('studio-intro-on')) {
    let deadline;

    function finishIntro() {
      window.clearTimeout(deadline);
      root.classList.remove('studio-intro-on', 'studio-intro-ready');
      document.removeEventListener('focusin', finishIntro);
      motion.removeEventListener('change', onMotionChange);
    }

    function beginExit() {
      if (root.classList.contains('studio-intro-on')) {
        root.classList.add('studio-intro-ready');
      }
    }

    function onMotionChange() {
      if (motion.matches) finishIntro();
    }

    intro.addEventListener('animationend', (event) => {
      if (event.target === intro) finishIntro();
    });
    document.addEventListener('focusin', finishIntro, { once: true });
    motion.addEventListener('change', onMotionChange);
    window.addEventListener('pageshow', (event) => {
      if (event.persisted) finishIntro();
    });

    const heroImages = Array.from(document.querySelectorAll('.studio-hero img'))
      .filter((img) => !img.closest('[hidden]'));
    const imageReady = heroImages.map((img) => {
      if (typeof img.decode === 'function') return img.decode();
      if (img.complete) return Promise.resolve();
      return new Promise((resolve) => {
        img.addEventListener('load', resolve, { once: true });
        img.addEventListener('error', resolve, { once: true });
      });
    });

    // Let the brand transition breathe while waiting for the visible hero assets.
    const minimum = new Promise((resolve) => window.setTimeout(resolve, 1100));
    const fontsReady = document.fonts ? document.fonts.ready : Promise.resolve();
    Promise.allSettled([minimum, fontsReady, ...imageReady]).then(beginExit);
    deadline = window.setTimeout(beginExit, 3500);
  }

  if (!motion.matches && 'IntersectionObserver' in window) {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.1 });
    document.querySelectorAll('.reveal').forEach((element) => observer.observe(element));
  }

  document.querySelectorAll('[data-carousel]').forEach((carousel) => {
    const slides = Array.from(carousel.querySelectorAll('[data-slide]'));
    const controls = carousel.querySelector('[data-carousel-controls]');
    if (slides.length < 2 || !controls) return;

    const previous = controls.querySelector('[data-carousel-prev]');
    const next = controls.querySelector('[data-carousel-next]');
    const play = controls.querySelector('[data-carousel-toggle]');
    const status = controls.querySelector('[data-carousel-status]');
    const live = controls.querySelector('[data-carousel-live]');
    const progress = controls.querySelector('[data-carousel-progress]');
    let index = 0;
    let playing = carousel.hasAttribute('data-autoplay') && !motion.matches;
    let inView = !('IntersectionObserver' in window);
    let hovering = false;
    let timer;
    let touchStart;
    controls.hidden = false;

    function showSlide(target, announce = false) {
      index = (target + slides.length) % slides.length;
      slides.forEach((slide, position) => {
        const current = position === index;
        slide.hidden = !current;
        slide.classList.toggle('is-current', current);
      });
      status.textContent = String(index + 1).padStart(2, '0') + ' / ' + String(slides.length).padStart(2, '0');
      progress.style.setProperty('--showcase-progress', ((index + 1) / slides.length * 100) + '%');
      if (announce) live.textContent = (english ? 'Project ' : 'Proyecto ') + (index + 1) + (english ? ' of ' : ' de ') + slides.length + ': ' + slides[index].dataset.slideName;
    }

    function schedule() {
      window.clearTimeout(timer);
      if (playing && !motion.matches && inView && !hovering &&
          !carousel.contains(document.activeElement) && !document.hidden) {
        timer = window.setTimeout(() => {
          showSlide(index + 1);
          schedule();
        }, 6500);
      }
    }

    function updatePlayButton() {
      play.hidden = motion.matches;
      play.textContent = english ? (playing ? 'Pause' : 'Play') : (playing ? 'Pausar' : 'Reproducir');
      play.setAttribute('aria-label', english ? (playing ? 'Pause slideshow' : 'Play slideshow') : (playing ? 'Pausar reproducción' : 'Reproducir carrusel'));
    }

    function step(direction) {
      showSlide(index + direction, true);
      schedule();
    }

    previous.addEventListener('click', () => step(-1));
    next.addEventListener('click', () => step(1));
    play.addEventListener('click', () => {
      playing = !playing;
      updatePlayButton();
      schedule();
    });
    carousel.addEventListener('mouseenter', () => {
      hovering = true;
      schedule();
    });
    carousel.addEventListener('mouseleave', () => {
      hovering = false;
      schedule();
    });
    carousel.addEventListener('focusin', schedule);
    carousel.addEventListener('focusout', () => window.setTimeout(schedule, 0));
    carousel.addEventListener('touchstart', (event) => {
      if (event.touches.length === 1) touchStart = event.touches[0];
    }, { passive: true });
    carousel.addEventListener('touchend', (event) => {
      if (!touchStart || !event.changedTouches.length) return;
      const touch = event.changedTouches[0];
      const distance = touch.clientX - touchStart.clientX;
      if (Math.abs(distance) > 55 && Math.abs(distance) > Math.abs(touch.clientY - touchStart.clientY)) {
        step(distance < 0 ? 1 : -1);
      }
      touchStart = undefined;
    }, { passive: true });
    carousel.addEventListener('touchcancel', () => { touchStart = undefined; });
    document.addEventListener('visibilitychange', schedule);
    motion.addEventListener('change', () => {
      if (motion.matches) playing = false;
      updatePlayButton();
      schedule();
    });

    if ('IntersectionObserver' in window) {
      const observer = new IntersectionObserver(([entry]) => {
        inView = entry.isIntersecting;
        schedule();
      }, { threshold: 0.25 });
      observer.observe(carousel);
    }

    showSlide(0);
    updatePlayButton();
    schedule();
  });

  const parallaxMedia = window.matchMedia('(min-width: 901px) and (pointer: fine)');
  const parallaxItems = Array.from(document.querySelectorAll('[data-parallax-zone]'))
    .map(zone => ({
      zone,
      target: zone.querySelector('[data-parallax]'),
      pointerX: 0,
      pointerY: 0,
      visible: !('IntersectionObserver' in window)
    }))
    .filter(item => item.target);

  let frame = 0;
  function parallaxEnabled() {
    return parallaxMedia.matches && !motion.matches;
  }
  function drawParallax() {
    frame = 0;
    if (!parallaxEnabled()) return;
    parallaxItems.forEach((item) => {
      if (!item.visible) return;
      const bounds = item.zone.getBoundingClientRect();
      const scroll = (window.innerHeight / 2 - bounds.top - bounds.height / 2) / (window.innerHeight / 2);
      const shift = Math.max(-1, Math.min(1, scroll)) * 5;
      item.target.style.setProperty('--parallax-x', (item.pointerX * 11).toFixed(2) + 'px');
      item.target.style.setProperty('--parallax-y', (item.pointerY * 9 + shift).toFixed(2) + 'px');
      item.target.style.setProperty('--parallax-angle', (item.pointerX * -.45).toFixed(2) + 'deg');
    });
  }
  function requestParallax() {
    if (parallaxEnabled() && !frame) frame = window.requestAnimationFrame(drawParallax);
  }
  function resetParallax() {
    if (parallaxEnabled()) {
      requestParallax();
      return;
    }
    parallaxItems.forEach((item) => {
      item.pointerX = 0;
      item.pointerY = 0;
      item.target.style.removeProperty('--parallax-x');
      item.target.style.removeProperty('--parallax-y');
      item.target.style.removeProperty('--parallax-angle');
    });
  }
  if (parallaxItems.length) {
    parallaxItems.forEach((item) => {
      item.zone.addEventListener('pointermove', (event) => {
        if (!parallaxEnabled() || event.pointerType === 'touch') return;
        const bounds = item.zone.getBoundingClientRect();
        item.pointerX = (event.clientX - bounds.left) / bounds.width * 2 - 1;
        item.pointerY = (event.clientY - bounds.top) / bounds.height * 2 - 1;
        requestParallax();
      });
      item.zone.addEventListener('pointerleave', () => {
        item.pointerX = 0;
        item.pointerY = 0;
        requestParallax();
      });
      if ('IntersectionObserver' in window) {
        const observer = new IntersectionObserver(([entry]) => {
          item.visible = entry.isIntersecting;
          requestParallax();
        });
        observer.observe(item.zone);
      }
    });
    window.addEventListener('scroll', requestParallax, { passive: true });
    window.addEventListener('resize', requestParallax, { passive: true });
    motion.addEventListener('change', resetParallax);
    parallaxMedia.addEventListener('change', resetParallax);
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
    const parts = english
      ? ['Hi, Steven. I am ' + nombre + ' from ' + negocio + '.', 'I am interested in: ' + select.value + '.', detalle || 'I would like to discuss my project.']
      : ['Hola, Steven. Soy ' + nombre + ', de ' + negocio + '.', 'Me interesa: ' + select.value + '.', detalle || 'Me gustaría conversar sobre mi proyecto.'];
    const mensaje = parts.join('\n\n');
    const url = 'https://wa.me/50689862668?text=' + encodeURIComponent(mensaje);
    const whatsappLink = document.createElement('a');
    whatsappLink.href = url;
    whatsappLink.target = '_blank';
    whatsappLink.rel = 'noopener noreferrer';
    whatsappLink.textContent = english ? 'Open WhatsApp in a new tab' : 'Abrir WhatsApp en otra pestaña';
    document.getElementById('form-feedback').replaceChildren(english ? 'Your message is ready. ' : 'Tu mensaje está listo. ', whatsappLink);
    whatsappLink.click();
  });
})();
