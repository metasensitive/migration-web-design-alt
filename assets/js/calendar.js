/* ==========================================================================
   calendar.js — Интерактивный календарь онлайн-записи + выбор слота
   Локализован (RU / EN / UZ), перерисовывается при смене языка.
   ========================================================================== */

(function bookingCalendar() {
  const root = document.querySelector('[data-calendar]');
  if (!root) return;

  const LOCALES = { ru: 'ru-RU', en: 'en-US', uz: 'uz-UZ' };
  const SLOTS = ['09:00', '09:30', '10:00', '10:30', '11:00', '11:30', '14:00', '14:30', '15:00', '15:30'];

  const tr = (k) => (window.tr ? window.tr(k) : k);
  const months = () => tr('months').split(',');
  const dow = () => tr('dow').split(',');
  const locale = () => LOCALES[window.currentLang] || 'ru-RU';

  const today = new Date();
  today.setHours(0, 0, 0, 0);
  let viewYear = today.getFullYear();
  let viewMonth = today.getMonth();
  let selectedDate = null;
  let selectedSlot = null;

  const titleEl = root.querySelector('.calendar__title');
  const gridEl = root.querySelector('.calendar__grid');
  const slotsEl = document.querySelector('[data-slots]');
  const summaryDate = document.querySelector('[data-summary-date]');
  const summaryTime = document.querySelector('[data-summary-time]');
  const confirmBtn = document.querySelector('[data-confirm]');

  function fmtDate(d) {
    return d.toLocaleDateString(locale(), { day: 'numeric', month: 'long', year: 'numeric' });
  }

  function render() {
    titleEl.textContent = `${months()[viewMonth]} ${viewYear}`;
    gridEl.innerHTML = '';

    dow().forEach((d) => {
      const cell = document.createElement('div');
      cell.className = 'calendar__dow';
      cell.textContent = d;
      gridEl.appendChild(cell);
    });

    const first = new Date(viewYear, viewMonth, 1);
    let startOffset = (first.getDay() + 6) % 7; // понедельник = 0
    const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();

    for (let i = 0; i < startOffset; i++) {
      gridEl.appendChild(document.createElement('div'));
    }

    for (let day = 1; day <= daysInMonth; day++) {
      const date = new Date(viewYear, viewMonth, day);
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'calendar__day';
      btn.textContent = String(day);

      const isPast = date < today;
      const isWeekend = [0, 6].includes(date.getDay());
      if (date.getTime() === today.getTime()) btn.classList.add('is-today');
      if (isPast || isWeekend) {
        btn.disabled = true;
        btn.title = isWeekend ? tr('appt.day.weekend') : tr('appt.day.past');
      }
      if (selectedDate && date.getTime() === selectedDate.getTime()) {
        btn.classList.add('is-selected');
      }

      btn.addEventListener('click', () => {
        selectedDate = date;
        selectedSlot = null;
        render();
        renderSlots();
        updateSummary();
      });
      gridEl.appendChild(btn);
    }
  }

  function renderSlots() {
    if (!slotsEl) return;
    if (!selectedDate) {
      slotsEl.innerHTML = `<p class="text-muted">${tr('appt.slots.empty')}</p>`;
      return;
    }
    slotsEl.innerHTML = '';
    SLOTS.forEach((time, i) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'slot';
      btn.textContent = time;
      if (i === 2 || i === 6) {
        btn.disabled = true;
        btn.title = tr('appt.slot.busy');
      }
      if (selectedSlot === time) btn.classList.add('is-selected');
      btn.addEventListener('click', () => {
        selectedSlot = time;
        renderSlots();
        updateSummary();
      });
      slotsEl.appendChild(btn);
    });
  }

  function updateSummary() {
    if (summaryDate) summaryDate.textContent = selectedDate ? fmtDate(selectedDate) : '—';
    if (summaryTime) summaryTime.textContent = selectedSlot || '—';
    if (confirmBtn) confirmBtn.disabled = !(selectedDate && selectedSlot);
  }

  root.querySelector('[data-prev-month]')?.addEventListener('click', () => {
    viewMonth--;
    if (viewMonth < 0) { viewMonth = 11; viewYear--; }
    render();
  });
  root.querySelector('[data-next-month]')?.addEventListener('click', () => {
    viewMonth++;
    if (viewMonth > 11) { viewMonth = 0; viewYear++; }
    render();
  });

  confirmBtn?.addEventListener('click', () => {
    if (!(selectedDate && selectedSlot)) return;
    window.showToast?.(`${tr('appt.confirmed')}: ${fmtDate(selectedDate)}, ${selectedSlot}`, 'success', 6000);
    selectedDate = null;
    selectedSlot = null;
    render();
    renderSlots();
    updateSummary();
  });

  // Перерисовка при смене языка
  document.addEventListener('langchange', () => {
    render();
    renderSlots();
    updateSummary();
  });

  render();
  renderSlots();
  updateSummary();
})();
