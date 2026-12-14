import { DEFAULT_TEMP } from './conversion.js?v=21ab125d3b33';

const STEP = 0.5;
const valid = value => Number.isFinite(value) && value > -273.15;

export function setup(saved, onChange) {
  const input = document.getElementById('air-temp');
  const cooler = document.getElementById('cooler');
  const warmer = document.getElementById('warmer');
  let celsius = valid(saved?.celsius) ? saved.celsius : DEFAULT_TEMP;

  function display() {
    input.value = String(celsius);
    input.removeAttribute('aria-invalid');
    cooler.disabled = !valid(celsius - STEP);
  }

  function step(delta) {
    celsius = Number((celsius + delta).toFixed(10));
    display();
    onChange({ celsius });
  }

  cooler.onclick = () => step(-STEP);
  warmer.onclick = () => step(STEP);
  input.onfocus = () => input.select();
  input.oninput = () => {
    const raw = input.value.trim().replace(',', '.').replace('−', '-');
    const value = Number(raw);
    if (!/^[+-]?(?:\d+\.?\d*|\.\d+)$/.test(raw) || !valid(value)) {
      input.setAttribute('aria-invalid', 'true');
      onChange({ error: 'Enter an air temperature above −273.15 °C.' });
      return;
    }
    celsius = value;
    input.removeAttribute('aria-invalid');
    cooler.disabled = !valid(celsius - STEP);
    onChange({ celsius });
  };
  display();
  return { celsius };
}
