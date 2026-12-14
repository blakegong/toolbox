import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

// Exercise the same versioned module URLs that a fresh page requests.
const page = new URL('../docs/hcho/index.html', import.meta.url);
const html = readFileSync(page, 'utf8');
const modules = [...html.matchAll(/from '([^']+)'/g)].map(match => new URL(match[1], page));
const [{ mount }, { hcho }, { setup }] = await Promise.all(modules.map(url => import(url)));

function loadPage(cookie = '') {
  const fields = [0, 1].map(() => ({
    labels: [{}], nextElementSibling: {},
    addEventListener(key, callback) { this[key] = callback; },
    removeAttribute() {}, setAttribute() {}, select() {},
  }));
  const elements = { 'air-temp': { removeAttribute() {}, setAttribute() {} } };
  const presets = [...html.matchAll(/data-ppb="(\d+)"/g)].map(([, ppb]) => ({
    dataset: { ppb },
    setAttribute(key, value) { this[key] = value; },
  }));
  globalThis.document = {
    cookie, querySelectorAll: selector => ({ ".pair input": fields, "[data-ppb]": presets })[selector] ?? [],
    getElementById: id => elements[id] ??= {},
  };
  mount({ ...hcho, setup });
  return { fields, elements, presets };
}

test('half-degree buttons preserve the edited concentration and reload scoped preferences', t => {
  t.after(() => { delete globalThis.document; });
  const { fields, elements } = loadPage();
  assert.equal(elements['air-temp'].value, '25');
  // Choose a concentration that crosses a rounding boundary with half a degree.
  fields[0].value = '10000';
  fields[0].input();
  const initial = fields[1].value;
  elements.warmer.onclick();
  assert.equal(elements['air-temp'].value, '25.5');
  assert.equal(fields[0].value, '10000');
  assert.ok(Number(fields[1].value) < Number(initial));
  fields[1].value = '0.1';
  fields[1].input();
  const before = fields[0].value;
  elements.cooler.onclick();
  elements.cooler.onclick();
  assert.equal(fields[1].value, '0.1');
  assert.ok(Number(fields[0].value) < Number(before));
  assert.match(document.cookie, /^toolbox\.hcho\.v1=.*; Path=.*\/hcho\/;/);
  const restored = loadPage(document.cookie.split(';')[0]);
  assert.equal(restored.elements['air-temp'].value, '24.5');
  assert.equal(restored.fields[1].value, '0.1');
  restored.elements.reset.onclick();
  assert.equal(restored.elements['air-temp'].value, '24.5');
  assert.equal(restored.fields[0].value, '');
});

test('presets select ppb, respect air temperature and deselect on custom input', t => {
  t.after(() => { delete globalThis.document; });
  const { fields, elements, presets } = loadPage();
  const selected = () => presets.map(button => button['aria-pressed']);
  assert.deepEqual(selected(), ['false', 'true']);
  presets[0].onclick();
  assert.deepEqual(selected(), ['true', 'false']);
  assert.equal(fields[0].value, '40');
  assert.equal(fields[1].value, '0.04909');
  elements.warmer.onclick();
  assert.equal(fields[1].value, '0.04901');
  const saved = document.cookie.split(';')[0];
  presets[1].onclick();
  assert.equal(fields[0].value, '100');
  fields[1].value = '0.08';
  fields[1].input();
  assert.deepEqual(selected(), ['false', 'false']);
  const restored = loadPage(saved);
  assert.equal(restored.presets[0]['aria-pressed'], 'true');
  assert.equal(restored.elements['air-temp'].value, '25.5');
});
