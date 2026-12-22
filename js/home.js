(() => {
  'use strict';
  // Menü
  const menu = document.getElementById('menu');
  const toggle = document.querySelector('.menu-toggle');
  toggle.addEventListener('click', () => toggle.setAttribute('aria-expanded', menu.classList.toggle('open')));
  menu.addEventListener('click', (event) => {
    if (!event.target.closest('a[href^="#"]')) return;
    menu.classList.remove('open');
    toggle.setAttribute('aria-expanded', 'false');
  });
  document.querySelectorAll('.sub-toggle').forEach((button) => {
    button.addEventListener('click', () => button.setAttribute('aria-expanded', button.parentElement.classList.toggle('open')));
  });

  // Zähler: zählt hoch, sobald er sichtbar wird
  if ('IntersectionObserver' in window && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
    const observer = new IntersectionObserver((entries) => entries.forEach(({ isIntersecting, target }) => {
      if (!isIntersecting) return;
      observer.unobserve(target);
      const end = Number(target.dataset.count);
      const start = performance.now();
      const tick = (now) => {
        const progress = Math.max(0, Math.min((now - start) / 1500, 1));
        target.textContent = `${Math.round(end * progress)}+`;
        if (progress < 1) requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    }));
    document.querySelectorAll('[data-count]').forEach((el) => observer.observe(el));
  }
})();
