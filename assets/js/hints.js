/* ==========================================================================
   hints.js — Система подсказок:
   1) тултипы у инфо-иконок (ⓘ),
   2) приветственный поп-ап при первом визите,
   3) закрываемый инфо-баннер вверху страницы.
   ========================================================================== */

/* --- 1. Тултипы --- */
(function tooltips() {
  const wraps = document.querySelectorAll('.hint-wrap');
  if (!wraps.length) return;

  let openTip = null;

  function closeAll() {
    document.querySelectorAll('.hint-wrap .tooltip:not([hidden])').forEach((t) => {
      t.hidden = true;
      t.closest('.hint-wrap').querySelector('.hint')?.setAttribute('aria-expanded', 'false');
    });
    openTip = null;
  }

  function place(tip) {
    tip.removeAttribute('data-pos');
    tip.style.left = '50%';
    tip.style.transform = 'translateX(-50%)';
    const r = tip.getBoundingClientRect();
    // если не влезает сверху — показать снизу
    if (r.top < 8) tip.setAttribute('data-pos', 'bottom');
    // горизонтальная коррекция у краёв экрана
    if (r.right > window.innerWidth - 8) {
      tip.style.left = 'auto';
      tip.style.right = '0';
      tip.style.transform = 'none';
    } else if (r.left < 8) {
      tip.style.left = '0';
      tip.style.transform = 'none';
    }
  }

  function open(wrap) {
    const btn = wrap.querySelector('.hint');
    const tip = wrap.querySelector('.tooltip');
    if (!tip) return;
    if (openTip && openTip !== tip) closeAll();
    tip.hidden = false;
    btn?.setAttribute('aria-expanded', 'true');
    openTip = tip;
    place(tip);
  }
  function close(wrap) {
    const tip = wrap.querySelector('.tooltip');
    if (!tip) return;
    tip.hidden = true;
    wrap.querySelector('.hint')?.setAttribute('aria-expanded', 'false');
    if (openTip === tip) openTip = null;
  }

  wraps.forEach((wrap) => {
    const btn = wrap.querySelector('.hint');
    if (!btn) return;
    btn.setAttribute('aria-expanded', 'false');
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      const tip = wrap.querySelector('.tooltip');
      tip.hidden ? open(wrap) : close(wrap);
    });
    // hover / фокус — показываем; уход — прячем
    wrap.addEventListener('mouseenter', () => open(wrap));
    wrap.addEventListener('mouseleave', () => close(wrap));
    btn.addEventListener('focus', () => open(wrap));
    btn.addEventListener('blur', () => close(wrap));
  });

  document.addEventListener('click', closeAll);
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeAll(); });
})();

/* --- 2. Приветственный поп-ап (первый визит) --- */
(function welcomePopup() {
  const modal = document.querySelector('[data-welcome]');
  if (!modal) return;

  const KEY = 'seen-welcome';
  const closeBtn = modal.querySelector('[data-welcome-close]');
  const okBtn = modal.querySelector('[data-welcome-ok]');
  const dontShow = modal.querySelector('[data-welcome-dontshow]');

  function open() { modal.hidden = false; }
  function close() {
    modal.hidden = true;
    if (!dontShow || dontShow.checked) localStorage.setItem(KEY, '1');
  }

  if (!localStorage.getItem(KEY)) setTimeout(open, 600);

  closeBtn?.addEventListener('click', close);
  okBtn?.addEventListener('click', close);
  modal.addEventListener('click', (e) => { if (e.target === modal) close(); });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !modal.hidden) close(); });
})();

/* --- Поисковая строка в шапке (прототип) --- */
(function protoSearch() {
  document.querySelectorAll('[data-search-form]').forEach((f) => {
    f.addEventListener('submit', (e) => {
      e.preventDefault();
      const q = f.querySelector('input')?.value.trim();
      if (!q) return;
      window.showToast?.((window.tr ? window.tr('search.proto') : 'Поиск — прототип'), 'info', 3500);
    });
  });
})();

/* --- 3. Инфо-баннер (закрываемый, с запоминанием) --- */
(function infoBanner() {
  const banner = document.querySelector('[data-info-banner]');
  if (!banner) return;
  const KEY = 'seen-infobanner';
  if (localStorage.getItem(KEY)) { banner.hidden = true; return; }
  banner.querySelector('[data-info-close]')?.addEventListener('click', () => {
    banner.hidden = true;
    localStorage.setItem(KEY, '1');
  });
})();
