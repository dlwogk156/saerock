import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = name => fs.readFileSync(path.join(root, name), 'utf8');
const contract = JSON.parse(read('scripts/typography/web-contract.json'));
const css = read('src/typography.css');
const binding = selector => contract.find(entry => entry.selector === selector);

test('every typography binding preserves the independently exported Figma metrics', () => {
  for (const entry of contract) {
    const original = JSON.parse(read('scripts/typography/' + entry.frame.replace(':', '-') + '.json'));
    const node = original.rows?.find(row => row[0] === entry.node);
    const text = original.texts?.find(text => text.id === entry.node);
    const size = node?.[3] ?? text?.size;
    const weight = node?.[4] ?? text?.weight;
    const line = node?.[5] ?? text?.line;
    const spacing = node?.[6] ?? text?.spacing;
    assert.equal(entry.css['font-size'], `${size}px`, entry.selector);
    assert.equal(entry.css['font-weight'], `${weight}`, entry.selector);
    assert.ok(Math.abs(parseFloat(entry.css['line-height']) - (line.unit === 'PERCENT' ? size * line.value / 100 : line.value)) < 0.00001, entry.selector);
    assert.ok(Math.abs(parseFloat(entry.css['letter-spacing']) - (spacing.unit === 'PERCENT' ? size * spacing.value / 100 : spacing.value)) < 0.00001, entry.selector);
    const expectedRule = `${entry.selector} { ${Object.entries(entry.css).map(([key, value]) => `${key}: ${value};`).join(' ')} }`;
    assert.ok(css.includes(expectedRule), entry.selector + ' missing from deployed stylesheet');
  }
});

test('inherited browser bold and button styles cannot change My and Home text weights', () => {
  assert.equal(binding('.my-profile-copy strong').css['font-weight'], '700');
  assert.equal(binding('.my-plant-row-copy strong').css['font-weight'], '700');
  assert.equal(binding('.home-status-card p').css['font-weight'], '400');
  assert.equal(binding('.around-reward > strong').css['font-weight'], '800');
  assert.equal(binding('.around-reward > p').css['font-weight'], '700');
  assert.equal(binding('.my-label').css['line-height'], '19.6px');
  assert.equal(binding('.my-day-badge').css['line-height'], '16.8px');
  assert.equal(binding('.home-name h1').css['line-height'], '30px');
  assert.equal(binding('.home-name h1').css['letter-spacing'], '0px');
});

test('non-SUIT outlined labels keep original line boxes and glyph insets without stretching', () => {
  const labels = JSON.parse(read('scripts/typography/outlined-labels.json'));
  for (const label of labels) {
    const svg = read(`public/assets/typography/${label.name}.svg`);
    assert.ok(svg.includes(`width="${label.width}" height="${label.height}" viewBox="0 0 ${label.width} ${label.height}"`));
    assert.ok(svg.includes(`transform="translate(${label.ink.x - label.box.x} ${label.ink.y - label.box.y})"`));
    assert.ok(!/<text\b|scale\(/.test(svg));
    assert.ok(read('src/App.js').includes(`alt: '${label.text}'`) || read('src/around.js').includes(`alt: '${label.text}'`));
  }
});

test('static and standalone builds load typography after component styles and prevent phone text autosizing', () => {
  const html = read('dist/index.html');
  assert.ok(html.indexOf('src/typography.css') > html.indexOf('src/my.css'));
  assert.equal(read('dist/src/typography.css'), css);
  assert.ok(css.includes('-webkit-text-size-adjust: 100%; text-size-adjust: 100%;'));
  const standalone = read('saerock-my-preview.html');
  assert.ok(standalone.includes(css.trim()));
  assert.ok(!/href="\.\/src\/typography.css"/.test(standalone));
  assert.ok(standalone.includes('typography/around-mission-number.svg'));
});
