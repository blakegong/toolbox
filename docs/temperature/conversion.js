export const temperature = {
  slug: 'temperature',
  labels: ['Celsius', 'Fahrenheit'],
  units: ['°C', '°F'],
  decimals: [1, 1],
  example: '25',
  forward: value => value * 9 / 5 + 32,
  reverse: value => (value - 32) * 5 / 9,
  allowNegative: true,
};
