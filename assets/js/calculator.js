/* ==========================================================================
   calculator.js — Калькулятор госпошлин (локализован RU / EN / UZ)
   ========================================================================== */

(function feeCalculator() {
  const form = document.querySelector('[data-calculator]');
  if (!form) return;

  const tr = (k) => (window.tr ? window.tr(k) : k);

  // Ключи услуг и их тарифы (₽). Названия берутся из словаря по языку.
  const TARIFFS = {
    rvp: { key: 'calc.svc.rvp', fee: 1600 },
    vnj: { key: 'calc.svc.vnj', fee: 5000 },
    patent: { key: 'calc.svc.patent', fee: 4200 },
    citizenship: { key: 'calc.svc.citizenship', fee: 3500 },
    invitation: { key: 'calc.svc.invitation', fee: 800 },
    passport_foreign: { key: 'calc.svc.passport', fee: 6000 },
  };

  const serviceSelect = form.querySelector('[data-service]');
  const qtyInput = form.querySelector('[data-qty]');
  const urgentCheck = form.querySelector('[data-urgent]');
  const sumEl = document.querySelector('[data-sum]');
  const breakdownEl = document.querySelector('[data-breakdown]');

  function money(n) {
    return n.toLocaleString('ru-RU') + ' ₽';
  }

  function buildOptions() {
    const current = serviceSelect.value;
    // первый option (плейсхолдер) переводится через data-i18n — не трогаем
    [...serviceSelect.querySelectorAll('option[data-tariff]')].forEach((o) => o.remove());
    Object.entries(TARIFFS).forEach(([key, t]) => {
      const opt = document.createElement('option');
      opt.value = key;
      opt.dataset.tariff = '1';
      opt.textContent = `${tr(t.key)} — ${t.fee.toLocaleString('ru-RU')} ₽`;
      serviceSelect.appendChild(opt);
    });
    serviceSelect.value = current;
  }

  function recalc() {
    const key = serviceSelect.value;
    if (!key || !TARIFFS[key]) {
      sumEl.textContent = '— ₽';
      breakdownEl.innerHTML = `<li class="text-muted">${tr('calc.breakdown.empty')}</li>`;
      return;
    }
    const base = TARIFFS[key].fee;
    const qty = Math.max(1, parseInt(qtyInput.value, 10) || 1);
    const urgent = urgentCheck.checked;

    const subtotal = base * qty;
    const urgentFee = urgent ? Math.round(subtotal * 0.3) : 0;
    const total = subtotal + urgentFee;

    sumEl.textContent = money(total);

    const rows = [
      `<li>${tr(TARIFFS[key].key)}: <strong>${money(base)}</strong></li>`,
      `<li>${tr('calc.b.qty')}: <strong>${qty}</strong></li>`,
    ];
    if (urgent) rows.push(`<li>${tr('calc.b.urgent')}: <strong>${money(urgentFee)}</strong></li>`);
    rows.push(`<li><strong>${tr('calc.b.total')}: ${money(total)}</strong></li>`);
    breakdownEl.innerHTML = rows.join('');
  }

  serviceSelect.addEventListener('change', recalc);
  qtyInput.addEventListener('input', recalc);
  urgentCheck.addEventListener('change', recalc);

  document.addEventListener('langchange', () => {
    buildOptions();
    recalc();
  });

  buildOptions();
  recalc();
})();
