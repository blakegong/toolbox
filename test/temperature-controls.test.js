import { mockStorage } from '../test-support/storage.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const page = new URL('../docs/temperature/index.html', import.meta.url);
const html = readFileSync(page, 'utf8');
const modules = [...html.matchAll(/from '([^']+)'/g)].map(match => new URL(match[1], page));
const [{ mount }, { temperature }] = await Promise.all(modules.map(url => import(url)));

function loadPage() {
  const fields = ['first', 'second'].map(id => ({
    id, labels: [{}], nextElementSibling: {},
    addEventListener(key, callback) { this[key] = callback; },
    removeAttribute() {}, setAttribute() {}, select() {},
  }));
  const groups = [...html.matchAll(/class="(decrease|increase)" data-adjust="(\w+)"/g)]
    .map(([, direction, adjust]) => ({
      dataset: { adjust }, classList: { contains: name => name === direction },
      buttons: [], append(button) { this.buttons.push(button); },
    }));
  const elements = {};
  globalThis.document = {
    querySelectorAll: key => ({ '.pair input': fields, '[data-adjust]': groups })[key] ?? [],
    getElementById: id => elements[id] ??= {},
    createElement: () => ({ setAttribute() {} }),
  };
  mount(temperature);
  return { fields, groups, elements };
}

test('all 16 buttons modify their own unit, convert and persist', t => {
  mockStorage(t);
  t.after(() => { delete globalThis.document; });
  const { fields, groups, elements } = loadPage();
  assert.equal(groups.length, 4);
  for (const [index, group] of groups.entries()) {
    const side = Math.floor(index / 2);
    assert.equal(group.buttons.length, 4);
    for (const [i, button] of group.buttons.entries()) {
      fields[side].value = '20,5';
      button.onclick();
      const expected = 20.5 + (index % 2 ? 1 : -1) * [1, 5, 10, 50][i];
      assert.equal(Number(fields[side].value), expected);
      const convert = side === 0 ? temperature.forward : temperature.reverse;
      assert.equal(fields[1 - side].value, convert(expected).toFixed(1));
    }
  }
  elements.reset.onclick();
  groups[0].buttons[3].onclick();
  assert.equal(fields[0].value, '-50');
  assert.equal(fields[1].value, '-58.0');
  assert.equal(loadPage().fields[0].value, '-50');
});
