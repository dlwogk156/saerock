import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = file => fs.readFileSync(path.join(root, file));

test('deployed plant photo is a display-sized WebP; original kept outside the deploy', () => {
  const webp = read('public/assets/my-plant.webp');
  assert.equal(webp.subarray(0, 4).toString(), 'RIFF');
  assert.equal(webp.subarray(8, 12).toString(), 'WEBP');
  assert.ok(webp.length < 200 * 1024);
  assert.ok(!fs.existsSync(path.join(root, 'public/assets/my-plant.png')));
  assert.ok(fs.existsSync(path.join(root, 'source-assets/my-plant.png')));
  assert.ok(read('src/my.js').toString().includes("'my-plant.webp'"));
});

test('SUIT ships as WOFF2 of the same variable font', () => {
  const woff2 = read('public/assets/SUIT-Variable.woff2');
  assert.equal(woff2.subarray(0, 4).toString(), 'wOF2');
  assert.ok(woff2.length < 800 * 1024);
  assert.ok(!fs.existsSync(path.join(root, 'public/assets/SUIT-Variable.ttf')));
  assert.match(read('src/styles.css').toString(), /url\('\.\.\/assets\/SUIT-Variable\.woff2'\) format\('woff2'\)/);
  assert.match(read('index.html').toString(), /href="\.\/assets\/SUIT-Variable\.woff2" as="font" type="font\/woff2"/);
});

test('looping video and motion pause off screen without changing the motion itself', () => {
  const app = read('src/App.js').toString();
  assert.match(app, /function useOffscreenPause\(\)/);
  assert.match(app, /useOffscreenPause\(\);/);
  for (const target of ['video', '.touch-orb-blob', '.character-layer', '.around-scan-spinner']) assert.ok(app.includes(target), target);
  assert.match(read('src/styles.css').toString(), /\.is-offscreen-paused[^{]*\{ animation-play-state: paused !important; \}/);
});

test('Vercel builds the static dist output', () => {
  const config = JSON.parse(read('vercel.json'));
  assert.equal(config.buildCommand, 'python3 scripts/build.py');
  assert.equal(config.outputDirectory, 'dist');
});
