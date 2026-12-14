import { mockStorage } from '../test-support/storage.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { tools } from '../docs/catalog.js';
import { hcho } from '../docs/hcho/conversion.js';
import { temperature } from '../docs/temperature/conversion.js';
import { convert } from '../docs/shared/convert.js';
import { preferences } from '../docs/shared/preferences.js';

test('each menu entry has an independent directory, icon and return link', () => {
  assert.equal(new Set(tools.map(tool => tool.slug)).size, tools.length);
  for (const { slug, title, description } of tools) {
    const path = new URL('../docs/' + slug + '/', import.meta.url);
    const html = readFileSync(new URL('index.html', path), 'utf8');
    assert.ok(html.includes(`<h1>${title}</h1>`), slug);
    assert.ok(html.includes(`<p>${description}</p>`), slug);
    assert.ok(html.includes('href="../"'));
    assert.ok(existsSync(new URL('icon.webp', path)));
  }
});

test('HCHO at 25 °C and 1 atm matches the NIOSH rounded value of 1.23 mg/m³ per ppm', () => {
  assert.equal(hcho.forward(1000).toFixed(2), '1.23');
  assert.equal(convert(hcho, 0, '0').value, '0.00000');
  assert.ok(convert(hcho, 1, '-0.1').error);
  assert.ok(Math.abs(hcho.reverse(0.1) - 81.49) < 0.02);
  for (const ppb of [0.001, 20, 100, 500]) {
    const result = hcho.forward(ppb);
    assert.ok(Math.abs(hcho.reverse(result) - ppb) < 0.0001);
  }
});

test('temperature converts either direction including negative numbers', () => {
  for (const [c, f] of [['0', '32'], ['100', '212'], ['-40', '-40'], ['20.5', '68.9']]) {
    assert.equal(convert(temperature, 0, c).value, Number(f).toFixed(1));
    assert.equal(convert(temperature, 1, f).value, Number(c).toFixed(1));
  }
  assert.equal(convert(temperature, 0, '−2,5').value, '27.5');
});

test('empty and invalid fields never produce misleading results', () => {
  for (const tool of [hcho, temperature]) {
    assert.deepEqual(convert(tool, 0, ''), { value: '', error: '' });
    for (const bad of ['1.2.3', 'Infinity', '0x10', '1e500']) {
      assert.ok(convert(tool, 1, bad).error);
    }
  }
});

test('each tool has its own localStorage key', t => {
  const data = mockStorage(t);
  for (const { slug } of tools) {
    preferences(slug).write({ slug });
    assert.equal(data.get('toolbox.' + slug), JSON.stringify({ slug }));
  }
  for (const { slug } of tools) {
    assert.deepEqual(preferences(slug).read(), { slug });
  }
});

test('air temperature changes the HCHO factor in both directions', () => {
  const cold = { celsius: 0 };
  const warm = { celsius: 25.5 };
  assert.equal(hcho.forward(1000, cold).toFixed(3), '1.340');
  assert.ok(hcho.forward(100, warm) < hcho.forward(100));
  assert.ok(hcho.reverse(0.1, warm) > hcho.reverse(0.1));
  assert.ok(Math.abs(hcho.reverse(hcho.forward(120, cold), cold) - 120) < 1e-9);
});

test('current pages include current dependency hashes', async () => {
  const { versionModules } = await import('../scripts/version-modules.js');
  assert.deepEqual(versionModules(), [], 'Run node scripts/version-modules.js after editing converters');
});

test('unit-specific decimal places in both directions, without rounding the source', () => {
  assert.equal(convert(hcho, 0, '40').value, '0.04909');
  assert.equal(convert(hcho, 1, '0.04908').value, '40.0');
  assert.equal(convert(temperature, 1, '33').value, '0.6');
  assert.equal(convert(temperature, 1, '32').value, '0.0');
});

test('small nonzero results show the display limit without losing the value', () => {
  const tiny = convert(hcho, 0, '0.001');
  assert.equal(tiny.value, '<0.00001');
  assert.equal(tiny.number, hcho.forward(0.001));
  assert.equal(convert(hcho, 1, '0.000001').value, '<0.1');
  assert.equal(convert(temperature, 1, '31.999').value, '>−0.1');
  assert.equal(convert(temperature, 1, '32.001').value, '<0.1');
  assert.equal(convert(hcho, 0, '0').value, '0.00000');
});
