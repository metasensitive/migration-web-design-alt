/* ==========================================================================
   slider.js — Промо-слайдер (карусель) на главной.
   Автопрокрутка с паузой, стрелки, точки, свайп, клавиатура, a11y,
   уважение prefers-reduced-motion, фолбэк для баннера-картинки.
   ========================================================================== */

(function promoSlider() {
  const root = document.querySelector('[data-slider]');
  if (!root) return;

  const track = root.querySelector('.slider__track');
  const slides = [...root.querySelectorAll('.slide')];
  const dotsWrap = root.querySelector('.slider__dots');
  const prevBtn = root.querySelector('.slider__arrow--prev');
  const nextBtn = root.querySelector('.slider__arrow--next');
  if (!track || slides.length === 0) return;

  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let index = 0;
  let timer = null;
  const DELAY = 9500;

  // Фолбэк для баннера-картинки (если файл не подгрузился)
  root.querySelectorAll('.slide--image img').forEach((img) => {
    const fallback = () => {
      const slide = img.closest('.slide--image');
      if (!slide || slide.classList.contains('is-fallback')) return;
      slide.classList.add('is-fallback');
      slide.setAttribute('data-fallback', img.getAttribute('alt') || 'Как получить ВНЖ в РФ');
      img.remove();
    };
    img.addEventListener('error', fallback);
    // картинка могла упасть (404) ещё до навешивания обработчика
    if (img.complete && img.naturalWidth === 0) fallback();
  });

  // Точки
  slides.forEach((_, i) => {
    const dot = document.createElement('button');
    dot.type = 'button';
    dot.className = 'slider__dot';
    dot.setAttribute('aria-label', `Слайд ${i + 1}`);
    dot.addEventListener('click', () => { goTo(i); restart(); });
    dotsWrap.appendChild(dot);
  });
  const dots = [...dotsWrap.children];

  function goTo(i) {
    index = (i + slides.length) % slides.length;
    track.style.transform = `translateX(-${index * 100}%)`;
    slides.forEach((s, n) => s.setAttribute('aria-hidden', String(n !== index)));
    dots.forEach((d, n) => d.setAttribute('aria-current', String(n === index)));
  }
  const next = () => goTo(index + 1);
  const prev = () => goTo(index - 1);

  function start() { if (!reduceMotion && slides.length > 1) timer = setInterval(next, DELAY); }
  function stop() { if (timer) { clearInterval(timer); timer = null; } }
  function restart() { stop(); start(); }

  nextBtn?.addEventListener('click', () => { next(); restart(); });
  prevBtn?.addEventListener('click', () => { prev(); restart(); });

  // Пауза при наведении/фокусе
  root.addEventListener('mouseenter', stop);
  root.addEventListener('mouseleave', start);
  root.addEventListener('focusin', stop);
  root.addEventListener('focusout', start);

  // Клавиатура
  root.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowRight') { next(); restart(); }
    if (e.key === 'ArrowLeft') { prev(); restart(); }
  });

  // Свайп
  let x0 = null;
  root.addEventListener('touchstart', (e) => { x0 = e.touches[0].clientX; }, { passive: true });
  root.addEventListener('touchend', (e) => {
    if (x0 === null) return;
    const dx = e.changedTouches[0].clientX - x0;
    if (Math.abs(dx) > 40) { dx < 0 ? next() : prev(); restart(); }
    x0 = null;
  });

  goTo(0);
  start();
})();
