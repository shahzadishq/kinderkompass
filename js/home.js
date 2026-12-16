(() => {
  'use strict';
  // Menü
  const menu = document.getElementById('menu');
  const toggle = document.querySelector('.menu-toggle');
  toggle.addEventListener('click', () => toggle.setAttribute('aria-expanded', menu.classList.toggle('open')));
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

  // Ohne Server: Die Nachricht wird im E-Mail-Programm der Besucher vorbereitet.
  const form = document.getElementById('contact-form');
  form.addEventListener('submit', (event) => {
    event.preventDefault();
    const { name, email, message } = Object.fromEntries(new FormData(form));
    const subject = encodeURIComponent(`Anfrage von ${name}`);
    const body = encodeURIComponent(`${message}\n\n${name}\n${email}`);
    document.getElementById('form-note').hidden = false;
    window.location.href = `mailto:${form.dataset.mail}?subject=${subject}&body=${body}`;
  });
})();
