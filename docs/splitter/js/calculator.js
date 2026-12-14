export const STEP = 0.5;

export function grams(input) {
  const value = String(input).trim().replace(',', '.');
  if (!/^(?:\d+\.?\d*|\.\d+)$/.test(value)) return null;
  const number = Number(value);
  return Number.isFinite(number) && number > 0 ? number : null;
}

export function adjust(input, direction) {
  const next = (grams(input) ?? 0) + direction * STEP;
  return next > 0 ? String(Number(next.toFixed(10))) : input;
}

export function calculate(catalog, { quantities, weight, dose }) {
  const portions = catalog
    .map(cup => ({ ...cup, quantity: quantities[cup.id] ?? 0 }))
    .filter(cup => cup.quantity > 0);
  const count = portions.reduce((sum, cup) => sum + cup.quantity, 0);
  const capacity = portions.reduce((sum, cup) => sum + cup.ml * cup.quantity, 0);
  const liquid = grams(weight);
  const coffee = grams(dose);

  // Keep full precision until display. Each row represents one cup type.
  for (const cup of portions) {
    cup.each = liquid === null ? null : liquid * (cup.ml / capacity);
  }
  return {
    count, capacity, portions, liquid, coffee,
    ratio: capacity && coffee ? capacity / coffee : null,
  };
}
