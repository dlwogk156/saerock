import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = file => fs.readFileSync(path.join(root, file), 'utf8');

test('desktop stage loads before the app and only on wide mouse screens', () => {
  const html = read('index.html');
  assert.ok(html.indexOf('./src/stage.js') < html.indexOf('./src/App.js'));
  const stage = read('src/stage.js');
  assert.match(stage, /\(min-width: 960px\) and \(hover: hover\) and \(pointer: fine\)/);
  assert.match(stage, /window\.self !== window\.top/);
  assert.match(stage, /제품디자인스튜디오IV/);
  assert.match(stage, /saerock-logo\.svg/);
  assert.match(stage, /iphone-17-pro-frame\.png/);
  assert.match(stage, /location\.origin \+ location\.pathname/);
});

test('phone frame screen matches the 402×874 app at its measured offset', () => {
  const png = fs.readFileSync(path.join(root, 'public/assets/iphone-17-pro-frame.png'));
  assert.equal(png.readUInt32BE(16), 450);
  assert.equal(png.readUInt32BE(20), 920);
  const css = read('src/stage.css');
  assert.match(css, /\.stage-screen \{ position: absolute; left: 24px; top: 23px; width: 402px; height: 874px;/);
  assert.ok(fs.existsSync(path.join(root, 'vendor/qrcode.js')));
});

test('standalone preview stays full screen without the stage', () => {
  const html = read('saerock-preview.html');
  assert.ok(!html.includes('stage.js'));
  assert.ok(!html.includes('stage.css'));
});

test('real touch devices hide the drawn status bar and home bar; the desktop frame keeps them', () => {
  const stage = read('src/stage.js');
  assert.ok(stage.indexOf("window.self !== window.top") < stage.indexOf("is-real-device"));
  assert.match(stage, /matchMedia\('\(pointer: coarse\)'\)\.matches\) document\.documentElement\.classList\.add\('is-real-device'\)/);
  assert.match(read('src/stage.css'), /html\.is-real-device \.status-bar, html\.is-real-device \.home-indicator, html\.is-real-device \.app-status-bar, html\.is-real-device \.app-home-indicator \{ visibility: hidden; \}/);
});
