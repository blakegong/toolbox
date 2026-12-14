import { mount } from '../shared/converter.js?v=99a842a538ae';
import { temperature } from './conversion.js?v=c96663cea828';

const { fields, valueAt, edit } = mount(temperature);

for (const group of document.querySelectorAll('[data-adjust]')) {
  const side = fields.findIndex(field => field.id === group.dataset.adjust);
  const input = fields[side];
  const decrease = group.classList.contains('decrease');
  for (const step of [1, 5, 10, 50]) {
    const button = document.createElement('button');
    button.textContent = (decrease ? '−' : '+') + step;
    const action = decrease ? 'Decrease' : 'Increase';
    button.setAttribute('aria-label', action + ' ' + temperature.labels[side] + ' by ' + step);
    button.onclick = () => {
      const value = input.value === '' ? 0 : valueAt(side);
      if (!Number.isFinite(value)) return input.focus();
      const next = value + (decrease ? -step : step);
      const digits = /^[<>]/.test(input.value) ? 1 : Math.min(10, input.value.replace(',', '.').split('.')[1]?.length ?? 0);
      edit(side, String(Number(next.toFixed(digits))));
    };
    group.append(button);
  }
}
