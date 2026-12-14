// Ideal gas law. M in g/mol, pressure in Pa, R in Pa·m³/(mol·K).
// The factor 1e-6 combines ppb (1e-9) and g to mg (1e3).
export const DEFAULT_TEMP = 25;

function factor({ celsius = DEFAULT_TEMP } = {}) {
  return 30.026 * 101325 / (8.314462618 * (celsius + 273.15)) * 1e-6;
}

export const hcho = {
  slug: 'hcho',
  labels: ['Parts per billion', 'Milligrams per cubic metre'],
  units: ['ppb', 'mg/m³'],
  decimals: [1, 5],
  example: '100',
  forward: (value, options) => value * factor(options),
  reverse: (value, options) => value / factor(options),
  allowNegative: false,
};
