import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import React from '../vendor/react.mjs';
import { INITIAL_AROUND, aroundReducer, restoreAroundState, validateAroundTool } from '../src/around-flow.js';
import { AroundTab, AroundOverlay } from '../src/around.js';
import { AppToast } from '../src/App.js';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const serverCache = {};
function loadAroundServerModule(name) {
  if (name === 'react') return React;
  if (serverCache[name]) return serverCache[name];
  const filename = name === 'react-dom' ? 'react-dom.production.cjs' : 'react-dom-server-legacy.browser.production.cjs';
  const module = { exports: {} };
  serverCache[name] = module.exports;
  vm.runInNewContext(fs.readFileSync(path.join(root, 'tests/vendor', filename), 'utf8'), { module, exports: module.exports, require: loadAroundServerModule, TextEncoder, TextDecoder, console }, { filename });
  return module.exports;
}
const { renderToStaticMarkup } = loadAroundServerModule('react-dom/server');
const noop = () => {};
const asset = name => './assets/' + name;
const photo = 'data:image/png;base64,' + fs.readFileSync(path.join(root, 'public/assets/around-sample-photo.png')).toString('base64');

test('mission can only complete after a valid local image and repeated completion is idempotent', () => {
  let state = restoreAroundState(null);
  assert.equal(aroundReducer(state, { type: 'complete', date: '2026-12-01T00:00:00Z' }), state);
  assert.equal(aroundReducer(state, { type: 'photo', photo: 'https://example.com/a.png' }), state);
  state = aroundReducer(state, { type: 'photo', photo });
  state = aroundReducer(state, { type: 'complete', date: '2026-12-01T00:00:00Z' });
  assert.equal(state.missionCompleted, true);
  assert.equal(state.photo, photo);
  assert.equal(aroundReducer(state, { type: 'complete', date: '2026-12-02T00:00:00Z' }), state);
  assert.equal(state.completedAt, '2026-12-01T00:00:00Z');
});

test('tool addition rejects blank, duplicate, or excessive names and preserves existing tools', () => {
  const state = restoreAroundState(null);
  for (const name of ['', '  ', '가습기', 'a'.repeat(25)]) {
    assert.ok(validateAroundTool(name, state.tools));
    assert.equal(aroundReducer(state, { type: 'add-tool', name }), state);
  }
  const next = aroundReducer(state, { type: 'add-tool', name: '  식물등  ' });
  assert.deepEqual(next.tools, [...INITIAL_AROUND.tools, '식물등']);
  assert.deepEqual(state.tools, INITIAL_AROUND.tools);
});

test('rescan preserves certified mission and household tools, and saved state sanitizes malformed fields', () => {
  const state = { ...restoreAroundState(null), photo, missionCompleted: true };
  const scanned = aroundReducer(state, { type: 'scan-complete' });
  assert.equal(scanned.scanCount, 2);
  assert.equal(scanned.photo, photo);
  assert.equal(scanned.missionCompleted, true);
  assert.deepEqual(scanned.tools, state.tools);
  const restored = restoreAroundState({ tools: [null, '분무기', '분무기'], photo: 'https://example.com', missionCompleted: true, completedAt: 'invalid', scanCount: -1 });
  assert.deepEqual(restored.tools, ['분무기']);
  assert.equal(restored.missionCompleted, false);
  assert.equal(restored.completedAt, null);
  assert.equal(restored.scanCount, 1);
});

const cases = [
  ['around', restoreAroundState(null)],
  ['around', { ...restoreAroundState(null), photo, missionCompleted: true, completedAt: '2026-12-01T00:00:00Z' }],
  ['around-check', restoreAroundState(null)],
  ['around-check', { ...restoreAroundState(null), photo }],
  ['around-complete', restoreAroundState(null)],
  ['around-complete', { ...restoreAroundState(null), photo, completedAt: '2026-12-01T00:00:00Z' }],
  ['around-scan', restoreAroundState(null)],
];
for (const [index, [route, state]] of cases.entries()) test(`Around rendering and exact local asset geometry: ${route} state ${index}`, () => {
  const markup = renderToStaticMarkup(React.createElement(AroundTab, { route, state, dispatch: noop, asset, navigate: noop, draft: {}, showToast: noop }));
  assert.ok(!/src="(?:undefined|null|https?:)/.test(markup));
  for (const match of markup.matchAll(/<img\b([^>]+)>/g)) {
    const attrs = match[1];
    const name = attrs.match(/src="\.\/assets\/([^"]+)"/)?.[1];
    if (!name) continue;
    const local = path.join(root, 'public/assets', name);
    assert.ok(fs.statSync(local).size > 0, name);
    if (!name.endsWith('.svg')) continue;
    const svg = fs.readFileSync(local, 'utf8');
    for (const dimension of ['width', 'height']) {
      const rendered = attrs.match(new RegExp('(?:^|\\s)' + dimension + '="([^"]+)"'))?.[1];
      const original = svg.match(new RegExp('<svg[^>]*\\b' + dimension + '="([^"]+)"'))?.[1];
      if (rendered && original) assert.equal(Number(rendered), Number(original), name + ' ' + dimension);
    }
  }
  if (route === 'around' && state.missionCompleted) assert.ok(markup.includes('열린 도전과제를 모두 완료했어요!'));
  if (route === 'around-check' && !state.photo) assert.ok(markup.includes('인증할 사진을 선택해 주세요'));
  if (route === 'around-check' && state.photo) assert.equal((markup.match(/<li\b/g) || []).length, 4);
});

test('tool and photo dialogs isolate interaction and expose actual photo picking options', () => {
  for (const route of ['around-tool', 'around-upload']) {
    const markup = renderToStaticMarkup(React.createElement(AroundOverlay, { route, state: restoreAroundState(null), navigate: noop, dispatch: noop, asset, logicalHeight: 800, Toast: AppToast }));
    assert.ok(markup.includes('role="dialog"'));
    assert.ok(markup.includes('aria-modal="true"'));
    assert.ok(markup.includes('height:800px'));
    if (route === 'around-upload') {
      assert.ok(markup.includes('capture="environment"'));
      assert.ok(markup.includes('앨범에서 가져오기'));
      assert.ok(markup.includes('폴더에서 가져오기'));
    }
  }
});

test('plant validation message uses the centered toast layer instead of the absolute form-error class', () => {
  const markup = renderToStaticMarkup(React.createElement(AppToast, { message: '식물 이름과 종류를 입력해 주세요.', onDismiss: noop }));
  assert.ok(markup.includes('app-toast-layer'));
  assert.ok(markup.includes('role="status"'));
  assert.ok(markup.includes('aria-live="polite"'));
  assert.ok(!markup.includes('form-error'));
  const css = fs.readFileSync(path.join(root, 'src/styles.css'), 'utf8');
  const rule = css.match(/\.app-toast-layer\s*\{([^}]+)\}/)[1];
  assert.ok(rule.includes('justify-content: center'));
  assert.ok(rule.includes('left: 24px') && rule.includes('right: 24px'));
});

test('Around active navigation preserves the full shadow and user-requested opacity', () => {
  const svg = fs.readFileSync(path.join(root, 'public/assets/around-nav-shadow.svg'), 'utf8');
  assert.ok(svg.includes('width="397" height="136" viewBox="0 -6 397 136"'));
  assert.ok(svg.includes('fill-opacity="0.9"'));
});
