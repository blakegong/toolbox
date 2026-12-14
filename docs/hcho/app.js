import { onStep } from '../shared/hold.js?v=a3716c5d8b92';
import { mount } from '../shared/converter.js?v=069beee5d2f4';
import { preferences } from '../shared/preferences.js?v=5a1cbf21d7db';
import { hcho, DEFAULT_TEMP } from './conversion.js?v=3b781aeeaee1';

const input = document.getElementById('air-temp');
const cooler = document.getElementById('cooler');
const warmer = document.getElementById('warmer');
const presets = document.querySelectorAll('[data-ppb]');
const valid = value => Number.isFinite(value) && value > -273.15;
const saved = preferences(hcho.slug).read();
const options = { celsius: valid(saved?.celsius) ? saved.celsius : DEFAULT_TEMP };
const { fields, edit, refresh } = mount(hcho, options, saved);

function highlight() {
  const ppb = Number(fields[0].value.replace(',', '.'));
  for (const button of presets) {
    button.setAttribute('aria-pressed', String(ppb === Number(button.dataset.ppb)));
  }
}

for (const button of presets) {
  button.onclick = () => {
    edit(0, button.dataset.ppb);
    highlight();
  };
}
for (const field of fields) field.addEventListener('input', highlight);
document.getElementById('reset').addEventListener('click', highlight);

function display() {
  input.value = String(options.celsius);
  input.removeAttribute('aria-invalid');
  cooler.disabled = !valid(options.celsius - 0.5);
  highlight();
}

function step(delta) {
  options.celsius = Number((options.celsius + delta).toFixed(10));
  delete options.error;
  refresh();
  display();
}

onStep(cooler, () => step(-0.5));
onStep(warmer, () => step(0.5));
input.onfocus = () => input.select();
input.oninput = () => {
  const raw = input.value.trim().replace(',', '.').replace('−', '-');
  if (/^[+-]?(?:\d+\.?\d*|\.\d+)$/.test(raw) && valid(Number(raw))) {
    options.celsius = Number(raw);
    delete options.error;
  } else {
    options.error = 'Enter an air temperature above −273.15 °C.';
  }
  input.setAttribute('aria-invalid', String(Boolean(options.error)));
  cooler.disabled = !valid(options.celsius - 0.5);
  refresh();
  highlight();
};
display();
