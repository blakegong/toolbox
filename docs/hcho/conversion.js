// Ideal gas law. M in g/mol, pressure in Pa, R in Pa·m³/(mol·K).
// The factor 1e-6 combines ppb (1e-9) and g to mg (1e3).
const factor = 30.026 * 101325 / (8.314462618 * 298.15) * 1e-6;

export const hcho = {
  slug: 'hcho',
  labels: ['Parts per billion', 'Milligrams per cubic metre'],
  units: ['ppb', 'mg/m³'],
  example: '100',
  forward: value => value * factor,
  reverse: value => value / factor,
  allowNegative: false,
};
