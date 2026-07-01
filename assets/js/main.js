/* ==========================================================================
   main.js — Общее: мобильное меню, контрастная тема, тосты, аккордеон, табы
   ========================================================================== */

/* --- Мобильное меню --- */
(function navMenu() {
  const toggle = document.querySelector('.nav-toggle');
  const nav = document.querySelector('.nav');
  if (!toggle || !nav) return;

  toggle.addEventListener('click', () => {
    const open = nav.classList.toggle('is-open');
    toggle.setAttribute('aria-expanded', String(open));
  });

  // Закрытие по клику на ссылку (моб.)
  nav.addEventListener('click', (e) => {
    if (e.target.closest('.nav__link')) {
      nav.classList.remove('is-open');
      toggle.setAttribute('aria-expanded', 'false');
    }
  });
})();

/* --- Тема высокой контрастности --- */
(function contrastTheme() {
  const btn = document.querySelector('.contrast-toggle');
  const root = document.documentElement;
  const saved = localStorage.getItem('theme');
  if (saved === 'contrast') root.setAttribute('data-theme', 'contrast');

  if (!btn) return;
  btn.addEventListener('click', () => {
    const isContrast = root.getAttribute('data-theme') === 'contrast';
    if (isContrast) {
      root.removeAttribute('data-theme');
      localStorage.setItem('theme', 'normal');
    } else {
      root.setAttribute('data-theme', 'contrast');
      localStorage.setItem('theme', 'contrast');
    }
    btn.setAttribute('aria-pressed', String(!isContrast));
  });
})();

/* --- Тосты-уведомления (глобальная функция window.showToast) --- */
(function toasts() {
  let stack = document.querySelector('.toast-stack');
  if (!stack) {
    stack = document.createElement('div');
    stack.className = 'toast-stack';
    stack.setAttribute('aria-live', 'polite');
    stack.setAttribute('aria-atomic', 'false');
    document.body.appendChild(stack);
  }

  const icons = {
    success: '✓',
    error: '✕',
    warning: '!',
    info: 'i',
  };

  window.showToast = function (message, type = 'info', timeout = 4000) {
    const toast = document.createElement('div');
    toast.className = `toast toast--${type}`;
    toast.setAttribute('role', 'status');
    toast.innerHTML = `<span class="toast__icon" aria-hidden="true">${icons[type] || 'i'}</span><span>${message}</span>`;
    stack.appendChild(toast);
    setTimeout(() => {
      toast.style.transition = 'opacity .3s, transform .3s';
      toast.style.opacity = '0';
      toast.style.transform = 'translateX(30px)';
      setTimeout(() => toast.remove(), 320);
    }, timeout);
  };
})();

/* --- Аккордеон --- */
(function accordion() {
  document.querySelectorAll('.accordion__header').forEach((header) => {
    header.addEventListener('click', () => {
      const expanded = header.getAttribute('aria-expanded') === 'true';
      const body = document.getElementById(header.getAttribute('aria-controls'));
      header.setAttribute('aria-expanded', String(!expanded));
      if (body) body.hidden = expanded;
    });
  });
})();

/* --- Табы --- */
(function tabs() {
  document.querySelectorAll('.tabs').forEach((tabs) => {
    const btns = tabs.querySelectorAll('.tabs__btn');
    btns.forEach((btn) => {
      btn.addEventListener('click', () => {
        const targetId = btn.getAttribute('aria-controls');
        btns.forEach((b) => b.setAttribute('aria-selected', 'false'));
        btn.setAttribute('aria-selected', 'true');
        tabs.querySelectorAll('.tabs__panel').forEach((p) => {
          p.hidden = p.id !== targetId;
        });
      });
    });
  });
})();

/* --- Появление элементов при скролле (.reveal-on-scroll) --- */
(function revealOnScroll() {
  const items = document.querySelectorAll('.reveal-on-scroll');
  if (!items.length || !('IntersectionObserver' in window)) {
    items.forEach((el) => el.classList.add('reveal'));
    return;
  }
  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('reveal');
          io.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12 }
  );
  items.forEach((el) => io.observe(el));
})();

/* --- Обновление года в подвале (в т.ч. после перевода подвала) --- */
function updateFooterYear() {
  document.querySelectorAll('[data-year]').forEach((el) => {
    el.textContent = String(new Date().getFullYear());
  });
}
updateFooterYear();
document.addEventListener('langchange', updateFooterYear);
