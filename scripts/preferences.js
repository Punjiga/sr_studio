(() => {
  const root = document.documentElement;
  const english = root.lang.startsWith('en');
  const media = window.matchMedia('(prefers-color-scheme: dark)');
  const buttons = Array.from(document.querySelectorAll('[data-theme-toggle]'));
  let preference;
  try { preference = localStorage.getItem('sr-theme'); } catch (_) {}

  function apply(theme) {
    root.dataset.theme = theme;
    const dark = theme === 'dark';
    buttons.forEach((button) => {
      button.hidden = false;
      const label = english
        ? (dark ? 'Switch to light mode' : 'Switch to dark mode')
        : (dark ? 'Cambiar a modo claro' : 'Cambiar a modo oscuro');
      button.setAttribute('aria-label', label);
      button.title = label;
      button.querySelector('[data-theme-icon]').textContent = dark ? '☀' : '☾';
    });
    const themeMeta = document.querySelector('meta[name="theme-color"]');
    if (themeMeta) themeMeta.content = getComputedStyle(document.body).backgroundColor;
  }

  const valid = value => value === 'light' || value === 'dark';
  apply(valid(preference) ? preference : (media.matches ? 'dark' : 'light'));
  buttons.forEach((button) => {
    button.addEventListener('click', () => {
      preference = root.dataset.theme === 'dark' ? 'light' : 'dark';
      try { localStorage.setItem('sr-theme', preference); } catch (_) {}
      apply(preference);
    });
  });
  media.addEventListener('change', () => {
    if (!valid(preference)) apply(media.matches ? 'dark' : 'light');
  });
  window.addEventListener('storage', (event) => {
    if (event.key !== 'sr-theme') return;
    preference = event.newValue;
    apply(valid(preference) ? preference : (media.matches ? 'dark' : 'light'));
  });
})();
