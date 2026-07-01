/* ==========================================================================
   validation.js — Валидация форм, маски ввода, многошаговая форма
   ========================================================================== */

/* --- Маски ввода (data-mask="phone|passport|date") --- */
(function masks() {
  const formatters = {
    phone(v) {
      const d = v.replace(/\D/g, '').slice(0, 11);
      let r = d;
      if (d.length > 0) r = '+7';
      if (d.length > 1) r += ' (' + d.slice(1, 4);
      if (d.length >= 4) r += ') ' + d.slice(4, 7);
      if (d.length >= 7) r += '-' + d.slice(7, 9);
      if (d.length >= 9) r += '-' + d.slice(9, 11);
      return r;
    },
    passport(v) {
      const d = v.replace(/\D/g, '').slice(0, 10);
      return d.length > 4 ? d.slice(0, 4) + ' ' + d.slice(4) : d;
    },
    date(v) {
      const d = v.replace(/\D/g, '').slice(0, 8);
      let r = d.slice(0, 2);
      if (d.length >= 3) r += '.' + d.slice(2, 4);
      if (d.length >= 5) r += '.' + d.slice(4, 8);
      return r;
    },
    card(v) {
      const d = v.replace(/\D/g, '').slice(0, 16);
      return d.replace(/(.{4})/g, '$1 ').trim();
    },
    expiry(v) {
      const d = v.replace(/\D/g, '').slice(0, 4);
      return d.length >= 3 ? d.slice(0, 2) + '/' + d.slice(2) : d;
    },
    digits(v) {
      return v.replace(/\D/g, '').slice(0, 4);
    },
  };

  document.querySelectorAll('[data-mask]').forEach((input) => {
    const fmt = formatters[input.dataset.mask];
    if (!fmt) return;
    input.addEventListener('input', () => {
      const pos = input.selectionStart;
      const before = input.value.length;
      input.value = fmt(input.value);
      const after = input.value.length;
      input.selectionStart = input.selectionEnd = pos + (after - before);
    });
  });
})();

/* --- Правила валидации --- */
const Validators = {
  required: (v) => v.trim().length > 0,
  email: (v) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v),
  phone: (v) => v.replace(/\D/g, '').length === 11,
  passport: (v) => v.replace(/\D/g, '').length === 10,
  date: (v) => /^\d{2}\.\d{2}\.\d{4}$/.test(v),
  minlen: (v, n) => v.trim().length >= Number(n),
};

function validateField(field) {
  const control = field.querySelector('.input, .select, .textarea');
  if (!control) return true;

  const rules = (control.dataset.rules || '').split('|').filter(Boolean);
  const value = control.type === 'checkbox' ? (control.checked ? 'on' : '') : control.value;
  let ok = true;
  let message = '';

  for (const rule of rules) {
    const [name, arg] = rule.split(':');
    const fn = Validators[name];
    if (fn && !fn(value, arg)) {
      ok = false;
      message = control.dataset[`msg${capitalize(name)}`] || defaultMessage(name, arg);
      break;
    }
  }

  field.classList.toggle('is-invalid', !ok);
  const errEl = field.querySelector('.field__error');
  if (errEl && !ok) errEl.textContent = message;
  return ok;
}

function capitalize(s) {
  return s.charAt(0).toUpperCase() + s.slice(1);
}

function defaultMessage(rule, arg) {
  const tr = window.tr || ((k) => k);
  return tr('v.' + rule) || 'Проверьте значение';
}

/* --- Валидация всей формы при сабмите --- */
(function formValidation() {
  document.querySelectorAll('form[data-validate]').forEach((form) => {
    // live-валидация после первого взаимодействия
    form.querySelectorAll('.field').forEach((field) => {
      const control = field.querySelector('.input, .select, .textarea');
      if (!control) return;
      control.addEventListener('blur', () => {
        if (field.classList.contains('is-invalid') || control.value) validateField(field);
      });
      control.addEventListener('input', () => {
        if (field.classList.contains('is-invalid')) validateField(field);
      });
    });

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const fields = [...form.querySelectorAll('.field')].filter(
        (f) => !f.closest('[hidden]')
      );
      let allOk = true;
      let firstInvalid = null;
      fields.forEach((f) => {
        if (!validateField(f) && allOk) {
          allOk = false;
          firstInvalid = f;
        } else if (!validateField(f)) {
          allOk = false;
        }
      });

      if (!allOk) {
        firstInvalid?.querySelector('.input, .select, .textarea')?.focus();
        window.showToast?.(window.tr?.('v.form.error') || 'Проверьте поля', 'error');
        return;
      }

      // Имитация отправки с индикатором загрузки
      const btn = form.querySelector('[type="submit"]');
      const original = btn ? btn.innerHTML : '';
      if (btn) {
        btn.disabled = true;
        btn.innerHTML = '<span class="spinner" aria-hidden="true"></span> …';
      }
      setTimeout(() => {
        if (btn) {
          btn.disabled = false;
          btn.innerHTML = original;
        }
        const okMsg = form.dataset.successKey
          ? window.tr?.(form.dataset.successKey)
          : form.dataset.success;
        window.showToast?.(okMsg || 'OK', 'success');
        form.reset();
        form.querySelectorAll('.is-invalid').forEach((f) => f.classList.remove('is-invalid'));
        if (typeof form.onValidSubmit === 'function') form.onValidSubmit();
      }, 1400);
    });
  });
})();

/* --- Многошаговая форма (data-multistep) --- */
(function multiStep() {
  const form = document.querySelector('[data-multistep]');
  if (!form) return;

  const steps = [...form.querySelectorAll('.form-step')];
  const stepperItems = [...document.querySelectorAll('.stepper__item')];
  let current = 0;

  function show(index) {
    steps.forEach((s, i) => (s.hidden = i !== index));
    stepperItems.forEach((item, i) => {
      item.classList.toggle('is-active', i === index);
      item.classList.toggle('is-done', i < index);
    });
    current = index;
    form.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  function validateStep(index) {
    let ok = true;
    steps[index].querySelectorAll('.field').forEach((f) => {
      if (!validateField(f)) ok = false;
    });
    return ok;
  }

  form.addEventListener('click', (e) => {
    if (e.target.closest('[data-next]')) {
      if (validateStep(current)) {
        if (current < steps.length - 1) show(current + 1);
      } else {
        window.showToast?.(window.tr?.('v.step.error') || 'Заполните поля', 'warning');
      }
    }
    if (e.target.closest('[data-prev]')) {
      if (current > 0) show(current - 1);
    }
  });

  show(0);
})();
