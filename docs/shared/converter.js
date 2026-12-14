import { preferences } from './preferences.js?v=5a1cbf21d7db';
import { convert } from './convert.js?v=6950c55dab0f';

// Only the last edited side is authoritative. Never convert a rounded result back.
export function mount(tool, options = {}, saved = preferences(tool.slug).read()) {
  const store = preferences(tool.slug);
  const fields = [...document.querySelectorAll('.pair input')];
  let source = saved?.side === 1 ? 1 : 0;

  let result;
  function refresh(persist = true) {
    const text = fields[source].value;
    const { value, number, error } = convert(tool, source, text, options);
    const target = 1 - source;
    fields[target].value = value;
    result = number;
    fields[target].removeAttribute('aria-invalid');
    fields[source].setAttribute('aria-invalid', String(Boolean(error && !options.error)));
    document.getElementById('message').textContent = error;
    document.getElementById('announcement').textContent = value ? value + ' ' + tool.units[target] : '';
    if (!error && persist) store.write({ side: source, text, ...options });
  }

  function edit(side, value) {
    source = side;
    if (value !== undefined) fields[side].value = value;
    refresh();
  }

  fields.forEach((input, side) => {
    input.labels[0].textContent = tool.labels[side];
    input.setAttribute('aria-describedby', 'message');
    input.nextElementSibling.textContent = tool.units[side];
    input.addEventListener('input', () => edit(side));
    input.addEventListener('focus', () => input.select());
  });
  document.getElementById('reset').onclick = () => {
    edit(0, '');
    fields[0].focus();
  };
  fields[source].value = typeof saved?.text === 'string' ? saved.text : tool.example;
  refresh(false);
  function valueAt(side) {
    if (side !== source) return result;
    return Number(fields[side].value.trim().replace(',', '.').replace('−', '-'));
  }
  return { fields, valueAt, edit, refresh };
}
