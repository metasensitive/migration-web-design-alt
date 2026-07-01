/* ==========================================================================
   stubs.js — Визуальные заглушки: чат-бот FAQ, виджет онлайн-оплаты,
   голосовое управление. Реальной логики/интеграций нет — это прототипы.
   Локализовано (RU / EN / UZ).
   ========================================================================== */

const tr = (k) => (window.tr ? window.tr(k) : k);

/* --- Чат-бот FAQ (захардкоженные ответы из словаря) --- */
(function chatBot() {
  const fabs = document.querySelectorAll('[data-chat-fab]');
  const panel = document.querySelector('[data-chat-panel]');
  if (!fabs.length || !panel) return;

  const log = panel.querySelector('.chat-log');
  const closeBtn = panel.querySelector('[data-chat-close]');

  function addMessage(text, who) {
    const msg = document.createElement('div');
    msg.className = `chat-msg chat-msg--${who}`;
    msg.textContent = text;
    log.appendChild(msg);
    log.scrollTop = log.scrollHeight;
  }

  function togglePanel(open) {
    panel.hidden = !open;
    fabs.forEach((f) => f.setAttribute('aria-expanded', String(open)));
    if (open && !log.dataset.greeted) {
      addMessage(tr('chat.greeting'), 'bot');
      log.dataset.greeted = 'true';
    }
  }

  fabs.forEach((f) => f.addEventListener('click', () => togglePanel(panel.hidden)));
  closeBtn?.addEventListener('click', () => togglePanel(false));

  panel.querySelectorAll('.chat-suggestions button').forEach((btn) => {
    btn.addEventListener('click', () => {
      const n = btn.dataset.key; // 1..4
      addMessage(btn.textContent.trim(), 'user');
      setTimeout(() => addMessage(tr('chat.a' + n) || tr('chat.fallback'), 'bot'), 450);
    });
  });
})();

/* --- Виджет онлайн-оплаты: валидация карты (заглушка) --- */
(function payWidget() {
  document.querySelectorAll('[data-pay-open]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const modal = document.querySelector('[data-pay-modal]');
      if (modal) modal.hidden = false;
    });
  });

  const modal = document.querySelector('[data-pay-modal]');
  if (!modal) return;

  function close() { modal.hidden = true; }
  modal.querySelector('[data-pay-close]')?.addEventListener('click', close);
  modal.addEventListener('click', (e) => { if (e.target === modal) close(); });

  const fieldOf = (input) => input.closest('.field');
  function setError(input, msgKey) {
    const field = fieldOf(input);
    if (!field) return;
    field.classList.add('is-invalid');
    const err = field.querySelector('.field__error');
    if (err) err.textContent = tr(msgKey);
  }
  function clearError(input) {
    fieldOf(input)?.classList.remove('is-invalid');
  }

  const num = modal.querySelector('[data-pay-num]');
  const exp = modal.querySelector('[data-pay-exp]');
  const cvv = modal.querySelector('[data-pay-cvv]');
  const holder = modal.querySelector('[data-pay-holder]');

  // сброс ошибки при вводе
  [num, exp, cvv, holder].forEach((el) => el && el.addEventListener('input', () => clearError(el)));

  function validate() {
    let ok = true;
    // Номер карты — 16 цифр
    if (num) {
      if (num.value.replace(/\D/g, '').length !== 16) { setError(num, 'pay.err.cardnum'); ok = false; }
    }
    // Срок MM/YY, месяц 1..12, не в прошлом
    if (exp) {
      const m = exp.value.match(/^(\d{2})\/(\d{2})$/);
      if (!m || +m[1] < 1 || +m[1] > 12) {
        setError(exp, 'pay.err.exp'); ok = false;
      } else {
        const now = new Date();
        const curY = now.getFullYear() % 100;
        const curM = now.getMonth() + 1;
        const yy = +m[2], mm = +m[1];
        if (yy < curY || (yy === curY && mm < curM)) { setError(exp, 'pay.err.exppast'); ok = false; }
      }
    }
    // CVV — 3 цифры
    if (cvv) {
      if (cvv.value.replace(/\D/g, '').length !== 3) { setError(cvv, 'pay.err.cvv'); ok = false; }
    }
    // Держатель — латиница, минимум 2 символа
    if (holder) {
      if (!/^[A-Za-z][A-Za-z\s'-]{1,}$/.test(holder.value.trim())) { setError(holder, 'pay.err.holder'); ok = false; }
    }
    return ok;
  }

  modal.querySelector('[data-pay-submit]')?.addEventListener('click', () => {
    if (!validate()) return;
    close();
    window.showToast?.(tr('pay.success'), 'success', 5000);
  });
})();

/* --- Голосовое управление (заглушка) --- */
(function voiceStub() {
  document.querySelectorAll('[data-voice]').forEach((btn) => {
    btn.addEventListener('click', () => {
      btn.classList.add('is-listening');
      window.showToast?.(tr('voice.listening'), 'info', 2200);
      setTimeout(() => btn.classList.remove('is-listening'), 2200);
    });
  });
})();

/* --- Закрытие любой модалки/чата по Esc --- */
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') {
    document.querySelectorAll('.modal:not([hidden])').forEach((m) => (m.hidden = true));
    const chat = document.querySelector('[data-chat-panel]');
    if (chat && !chat.hidden) chat.hidden = true;
  }
});
