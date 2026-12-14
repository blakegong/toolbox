import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { tools } from '../docs/catalog.js';
import { onStep } from '../docs/shared/hold.js';

test('numeric controls request decimal input and every page links the manifest', () => {
  for (const slug of ['', ...tools.map(tool => tool.slug)]) {
    const html = readFileSync(new URL('../docs/' + slug + '/index.html', import.meta.url), 'utf8');
    assert.match(html, /rel="manifest"/);
    assert.match(html, /rel="apple-touch-icon"/);
    for (const [input] of html.matchAll(/<input\b[^>]*>/g)) {
      if (!input.includes('checkbox')) assert.match(input, /inputmode="decimal"/);
    }
  }
});

test('taps step once, holds repeat and cancellation stops the timer', t => {
  t.mock.timers.enable({ apis: ['setTimeout'] });
  globalThis.window = new EventTarget();
  t.after(() => { delete globalThis.window; });
  const button = new EventTarget();
  button.isConnected = true;
  let count = 0;
  onStep(button, () => count++);
  const press = () => button.dispatchEvent(Object.assign(new Event('pointerdown'), { isPrimary: true, button: 0 }));
  press();
  button.dispatchEvent(new Event('pointerup'));
  button.onclick({ detail: 1 });
  assert.equal(count, 1);
  press();
  t.mock.timers.tick(450);
  t.mock.timers.tick(160);
  button.dispatchEvent(new Event('pointerup'));
  button.onclick({ detail: 1 });
  assert.equal(count, 3);
  for (const reason of ['pointercancel', 'pointerleave']) {
    press();
    button.dispatchEvent(new Event(reason));
    t.mock.timers.tick(500);
  }
  assert.equal(count, 3);
  button.onclick({ detail: 0 });
  assert.equal(count, 4);
});
