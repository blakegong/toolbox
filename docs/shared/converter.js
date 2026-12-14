import { preferences } from './preferences.js?v=2a22d1ffe98d';
import { convert } from './convert.js?v=316aa531be0d';

export function mount(tool) {
  const preferencesStore = preferences(tool.slug);
  const saved = preferencesStore.read();
  let source = saved?.side === 1 ? 1 : 0;
  const text = typeof saved?.text === 'string' ? saved.text : tool.example;
  let options = {};
  const fields = [...document.querySelectorAll('.pair input')];
  const message = document.getElementById('message');

  function update(side, persist = true) {
    source = side;
    const input = fields[side].value;
    const { value, error } = convert(tool, side, input, options);
    const target = 1 - side;
    fields[target].value = value;
    fields[target].removeAttribute('aria-invalid');
    fields[side].setAttribute('aria-invalid', String(Boolean(error && !options.error)));
    message.textContent = error;
    document.getElementById('announcement').textContent = value ? value + ' ' + tool.units[target] : '';
    if (!error && persist) preferencesStore.write({ side, text: input, ...options });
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
  fields[source].value = text;
  if (tool.setup) {
    options = tool.setup(saved, next => {
      options = next;
      update(source);
    });
  }
  update(source, false);
}
