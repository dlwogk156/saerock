import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { onboardingFit } from '../src/App.js';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const app = fs.readFileSync(path.join(root, 'src/App.js'), 'utf8');
// Visible design window for a given fit, in design px.
const windowOf = (fit, height) => { const top = -fit.y / fit.scale; return [top, top + height / fit.scale]; };

test('onboarding keeps design y 104~786 visible and centered on common phones', () => {
  for (const [width, height] of [[393, 659], [375, 548], [402, 700], [440, 760]]) {
    const scale = Math.min(width, 402) / 402;
    const fit = onboardingFit(Math.min(width, 402), height, scale);
    const [top, bottom] = windowOf(fit, height);
    assert.ok(top <= 104.5 && bottom >= 785.5, `${width}x${height}: ${top}~${bottom}`);
    assert.ok(top >= -0.5 && bottom <= 874.5, `${width}x${height} stays inside the frame`);
    assert.ok(fit.scale <= scale + 1e-9);
  }
});

test('tall viewports center the whole 874 frame instead of cropping', () => {
  const fit = onboardingFit(402, 1000, 1);
  assert.equal(fit.scale, 1);
  assert.equal(fit.y, (1000 - 874) / 2);
});

test('real-device rules: onboarding fixed, app screens lose the 62px status band, bottom tail trimmed to GNB clearance', () => {
  assert.match(app, /const STATUS_BAR_TRIM = 62;/);
  assert.match(app, /const trim = realDevice && appPage \? STATUS_BAR_TRIM : 0;/);
  assert.match(app, /const fitOnboarding = realDevice && !appPage;/);
  assert.match(app, /const GNB_CLEARANCE = 142;/);
  assert.match(app, /useTrimBottomWhitespace\(realDevice && appPage, route, scale\);/);
  assert.match(fs.readFileSync(path.join(root, 'src/stage.css'), 'utf8'), /html\.is-fixed-onboarding, html\.is-fixed-onboarding body \{ height: 100%; overflow: hidden;/);
});

test('real devices: status bar area takes each screen top color; header blur starts at the visible top', () => {
  assert.match(app, /homeHero \? '#078565'/);
  assert.match(app, /setProperty\('--page-top', theme\)/);
  const css = fs.readFileSync(path.join(root, 'src/stage.css'), 'utf8');
  assert.match(css, /html\.is-real-device, html\.is-real-device body \{ background: var\(--page-top, #f3f7f5\); \}/);
  assert.match(css, /html\.is-real-device \.app-header::before \{ top: 62px; \}/);
});

test('real devices: header begins with the status bar color and fades out (no hard top edge)', () => {
  const css = fs.readFileSync(path.join(root, 'src/stage.css'), 'utf8');
  assert.match(css, /html\.is-real-device \.app-header::before \{ background: linear-gradient\(to bottom, var\(--page-top, #f3f7f5\) 0, var\(--page-top, #f3f7f5\) 22px, transparent 100%\); \}/);
});
