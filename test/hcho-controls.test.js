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
  globalThis.document = {
    cookie, querySelectorAll: () => fields,
    getElementById: id => elements[id] ??= {},
  };
  mount({ ...hcho, setup });
  return { fields, elements };
}

test('half-degree buttons preserve the edited concentration and reload scoped preferences', t => {
  t.after(() => { delete globalThis.document; });
  const { fields, elements } = loadPage();
  assert.equal(elements['air-temp'].value, '25');
  const initial = fields[1].value;
  elements.warmer.onclick();
  assert.equal(elements['air-temp'].value, '25.5');
  assert.equal(fields[0].value, '100');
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
