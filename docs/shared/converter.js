import { preferences } from './preferences.js';
import { convert } from './convert.js';

export function mount(tool) {
  const preferencesStore = preferences(tool.slug);
  const fields = [...document.querySelectorAll('.pair input')];
  const message = document.getElementById('message');

  function update(side, persist = true) {
    const text = fields[side].value;
    const { value, error } = convert(tool, side, text);
    const target = 1 - side;
    fields[target].value = value;
    fields[target].removeAttribute('aria-invalid');
    fields[side].setAttribute('aria-invalid', String(Boolean(error)));
    message.textContent = error;
    document.getElementById('announcement').textContent = value ? value + ' ' + tool.units[target] : '';
    if (persist && !error) preferencesStore.write({ side, text });
  }

  fields.forEach((input, side) => {
    input.labels[0].textContent = tool.labels[side];
    input.nextElementSibling.textContent = tool.units[side];
    input.addEventListener('input', () => update(side));
    input.addEventListener('focus', () => input.select());
    if (tool.allowNegative) {
      const sign = document.createElement('button');
      sign.textContent = '±';
      sign.setAttribute('aria-label', 'Change sign of ' + tool.labels[side]);
      sign.onclick = () => {
        const raw = input.value.trim();
        input.value = /^[-−]/.test(raw) ? raw.slice(1) : '-' + raw.replace(/^\+/, '');
        input.focus();
        input.setSelectionRange(input.value.length, input.value.length);
        update(side);
      };
      input.before(sign);
    }
  });

  document.getElementById('reset').onclick = () => {
    fields[0].value = '';
    update(0);
    fields[0].focus();
  };
  const saved = preferencesStore.read();
  const side = saved?.side === 1 ? 1 : 0;
  fields[side].value = typeof saved?.text === 'string' ? saved.text : tool.example;
  update(side, false);
}
