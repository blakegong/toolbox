import { grams } from './calculator.js';

const cookieName = 'pourSettings';
const legacyOrder = ['acme', 'ivory', 'stone', 'glass'];

export function defaults(cups, reset = false) {
  return {
    quantities: Object.fromEntries(cups.map(cup => [cup.id, !reset && cup.selected ? 1 : 0])),
    weight: reset ? '' : '40',
    dose: '22',
  };
}

export function restore(cups, storage = document) {
  const state = defaults(cups);
  try {
    const entry = storage.cookie.split(/;\s*/).find(item => item.startsWith(cookieName + '='));
    if (!entry) return state;
    const saved = JSON.parse(decodeURIComponent(entry.slice(cookieName.length + 1)));
    const counts = Array.isArray(saved.qty)
      ? Object.fromEntries(legacyOrder.map((id, index) => [id, saved.qty[index]]))
      : saved.quantities;
    if (!counts || typeof counts !== 'object') return state;
    for (const { id } of cups) {
      const value = counts[id];
      state.quantities[id] = Number.isSafeInteger(value) && value > 0 ? value : 0;
    }
    for (const key of ['weight', 'dose']) {
      const value = saved[key];
      if (typeof value === 'string' && (value === '' || grams(value))) state[key] = value;
    }
  } catch {
    // Blocked or damaged cookies should never prevent calculation.
  }
  return state;
}

export function save(state, storage = document) {
  try {
    const data = encodeURIComponent(JSON.stringify(state));
    // Scope to this project, including on a shared github.io origin.
    storage.cookie = cookieName + '=' + data + '; Max-Age=31536000; SameSite=Lax; Secure';
  } catch {
    // The current session remains usable when persistence is unavailable.
  }
}
