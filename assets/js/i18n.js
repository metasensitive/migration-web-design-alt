/* ==========================================================================
   i18n.js — Мультиязычность (RU / EN / UZ)
   Словари встроены в файл, чтобы переключение работало даже при открытии
   сайта напрямую через file:// (без сервера и fetch).

   Поддерживаемые атрибуты:
     data-i18n        → textContent (обычный текст)
     data-i18n-html   → innerHTML   (текст со ссылками/<strong> и т.п.)
     data-i18n-ph     → placeholder (поля ввода)
     data-i18n-aria   → aria-label  (кнопки-иконки)
   Ключи и переводы см. в assets/js/i18n-dict.js.
   ========================================================================== */

(function i18nInit() {
  const LANGS = ['ru', 'en', 'uz'];
  const dicts = window.I18N || {};

  function t(lang, key) {
    const d = dicts[lang] || dicts.ru || {};
    return d[key];
  }

  // Хелпер для JS-модулей: перевод по текущему языку с фолбэком на RU и ключ.
  window.tr = function (key) {
    const lang = window.currentLang || localStorage.getItem('lang') || 'ru';
    const v = t(lang, key);
    if (v !== undefined) return v;
    const ru = t('ru', key);
    return ru !== undefined ? ru : key;
  };

  function apply(lang) {
    document.querySelectorAll('[data-i18n]').forEach((el) => {
      const v = t(lang, el.getAttribute('data-i18n'));
      if (v !== undefined) el.textContent = v;
    });
    document.querySelectorAll('[data-i18n-html]').forEach((el) => {
      const v = t(lang, el.getAttribute('data-i18n-html'));
      if (v !== undefined) el.innerHTML = v;
    });
    document.querySelectorAll('[data-i18n-ph]').forEach((el) => {
      const v = t(lang, el.getAttribute('data-i18n-ph'));
      if (v !== undefined) el.setAttribute('placeholder', v);
    });
    document.querySelectorAll('[data-i18n-aria]').forEach((el) => {
      const v = t(lang, el.getAttribute('data-i18n-aria'));
      if (v !== undefined) el.setAttribute('aria-label', v);
    });
    document.querySelectorAll('[data-i18n-alt]').forEach((el) => {
      const v = t(lang, el.getAttribute('data-i18n-alt'));
      if (v !== undefined) el.setAttribute('alt', v);
    });

    document.documentElement.lang = lang;
    document.querySelectorAll('.lang-switch button').forEach((btn) => {
      btn.setAttribute('aria-pressed', String(btn.dataset.lang === lang));
    });
    localStorage.setItem('lang', lang);
    // прокидываем текущий язык другим модулям (чат-бот и т.д.)
    window.currentLang = lang;
    document.dispatchEvent(new CustomEvent('langchange', { detail: { lang } }));
  }

  window.applyLang = apply;

  document.querySelectorAll('.lang-switch button').forEach((btn) => {
    btn.addEventListener('click', () => apply(btn.dataset.lang));
  });

  const saved = localStorage.getItem('lang');
  apply(LANGS.includes(saved) ? saved : 'ru');
})();
