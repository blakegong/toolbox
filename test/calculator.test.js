import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { cups } from '../docs/splitter/js/cups.js';
import { calculate, adjust, grams } from '../docs/splitter/js/calculator.js';
import { defaults, save, restore } from '../docs/splitter/js/settings.js';

test('catalog has stable unique IDs and matching illustrations', () => {
  assert.equal(new Set(cups.map(cup => cup.id)).size, cups.length);
  for (const cup of cups) {
    assert.match(cup.id, /^[a-z][a-z0-9-]*$/);
    assert.ok(cup.name && Number.isFinite(cup.ml) && cup.ml > 0);
    assert.match(cup.color, /^#[a-f0-9]{6}$/i);
    assert.ok(existsSync(new URL('../docs/splitter/cups/' + cup.id + '.webp', import.meta.url)));
  }
});

const sample = [
  { id: 'large', ml: 160, selected: true },
  { id: 'small', ml: 100, selected: true },
];

test('40 g split and ratio use different denominators', () => {
  const result = calculate(sample, defaults(sample));
  assert.equal(result.ratio.toFixed(1), '11.8');
  assert.deepEqual(result.portions.map(cup => cup.each.toFixed(1)), ['24.6', '15.4']);
});

test('repeated and new cups contribute every serving', () => {
  const catalog = [...sample, { id: 'new', ml: 80 }];
  const state = { weight: '48', dose: '20', quantities: { large: 1, small: 0, new: 4 } };
  const result = calculate(catalog, state);
  assert.equal(result.count, 5);
  assert.equal(result.capacity, 480);
  assert.deepEqual(result.portions.map(cup => cup.each), [16, 8]);
  assert.equal(result.ratio, 24);
});

test('missing inputs are independent and reset clears quantities', () => {
  const state = defaults(sample);
  assert.equal(calculate(sample, { ...state, weight: '' }).capacity, 260);
  assert.equal(calculate(sample, { ...state, dose: '0' }).ratio, null);
  assert.equal(calculate(sample, defaults(sample, true)).count, 0);
});

test('half-gram controls preserve decimal values', () => {
  assert.equal(adjust('40', 1), '40.5');
  assert.equal(adjust('22', -1), '21.5');
  assert.equal(adjust('0.5', -1), '0.5');
  assert.equal(adjust('20,3', 1), '20.8');
  for (const bad of ['', '0', '-2', '1e2', 'Infinity', '1.2.3']) assert.equal(grams(bad), null);
});

test('saved selections survive catalog additions and reordering', () => {
  const storage = {};
  const state = defaults(sample);
  state.weight = '40.5';
  state.quantities.small = 3;
  save(state, storage);
  storage.cookie = storage.cookie.split(';')[0];
  const loaded = restore([{ id: 'extra' }, ...sample.toReversed()], storage);
  assert.deepEqual(loaded.quantities, { small: 3, large: 1, extra: 0 });
  assert.equal(loaded.weight, '40.5');
});

test('ignored legacy, damaged and blocked cookies', () => {
  const catalog = [{ id: 'glass' }, { id: 'acme' }];
  const cookie = 'pourSettings=' + encodeURIComponent(JSON.stringify({ qty: [2, 0, 0, 1] }));
  assert.deepEqual(restore(catalog, { cookie }).quantities, { glass: 0, acme: 0 });
  assert.deepEqual(restore(sample, { cookie: 'pourSettings=%' }), defaults(sample));
  const blocked = { set cookie(value) { throw new Error('blocked'); } };
  assert.doesNotThrow(() => save(defaults(sample), blocked));
});
