import { preferences } from '../../shared/preferences.js?v=2a22d1ffe98d';
import { grams } from './calculator.js?v=e0402d030b6f';

const settings = preferences('splitter');

export function defaults(cups, reset = false) {
  return {
    quantities: Object.fromEntries(cups.map(cup => [cup.id, !reset && cup.selected ? 1 : 0])),
    weight: reset ? '' : '40',
    dose: '22',
  };
}

export function restore(cups, storage = document) {
  const state = defaults(cups);
  const saved = settings.read(storage);
  const counts = saved?.quantities;
  if (!counts || typeof counts !== 'object' || Array.isArray(counts)) return state;
  for (const { id } of cups) {
    const value = counts[id];
    state.quantities[id] = Number.isSafeInteger(value) && value > 0 ? value : 0;
  }
  for (const key of ['weight', 'dose']) {
    const value = saved[key];
    if (typeof value === 'string' && (value === '' || grams(value))) state[key] = value;
  }
  return state;
}

export const save = settings.write;
