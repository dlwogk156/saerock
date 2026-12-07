import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import React from '../vendor/react.mjs';
import { ROUTES, resolveRoute, validateSignup, validateStep, toggleProblem, serializableDraft, scaleForWidth, INITIAL_SOUND, soundReducer } from '../src/flow.js';
import { AppHeader, AppFooter, AppViewport } from '../src/layout.js';
import { App, StartScreen, ProfileScreen, AuthScreen, QuestionnaireScreen, CompletionScreen, DeviceScreen, ScanScreen, Modal, HomeArrival, HomeSoundScreen } from '../src/App.js';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const cache = {};
function loadServerModule(name) {
  if (name === 'react') return React;
  if (cache[name]) return cache[name];
  const filename = name === 'react-dom' ? 'react-dom.production.cjs' : 'react-dom-server-legacy.browser.production.cjs';
  const module = { exports: {} };
  cache[name] = module.exports;
  vm.runInNewContext(fs.readFileSync(path.join(root, 'tests/vendor', filename), 'utf8'), {
    module, exports: module.exports, require: loadServerModule, TextEncoder, TextDecoder, console,
  }, { filename });
  return module.exports;
}
const { renderToStaticMarkup } = loadServerModule('react-dom/server');
const noop = () => {};
const sample = { name: '민아', gender: '선택 안 함', age: 27, plantName: '오래오래사라라', plantType: '몬스테라', duration: '1~3개월', mastery: '초보 식집사', problems: ['잎 끝이 말라요'] };

test('every route supports direct links; unknown links recover to the start', () => {
  for (const [name, route] of Object.entries(ROUTES)) assert.equal(resolveRoute('#' + route.path), name);
  assert.equal(resolveRoute('#/not-a-screen'), 'start');
  assert.equal(resolveRoute('#/house-scan/done/'), 'scanned');
});

test('questionnaire reaches setup without skipping any of the five stages', () => {
  const visited = [];
  let route = 'profile';
  while (ROUTES[route].step) {
    assert.equal(validateStep(route, sample), '');
    assert.ok(!visited.includes(route));
    visited.push(route);
    route = ROUTES[route].next;
  }
  assert.deepEqual(visited, ['profile', 'plant', 'duration', 'mastery', 'problems']);
  assert.equal(route, 'setup');
  for (let i = 1; i < visited.length; i++) assert.equal(ROUTES[visited[i]].back, visited[i-1]);
});

test('signup rejects invalid credentials and missing required consent; optional consent stays optional', () => {
  const valid = { email: 'demo@example.com', password: 'Demo1234', confirmation: 'Demo1234', terms: [true, true, false] };
  assert.equal(validateSignup(valid), '');
  for (const patch of [{ email: 'invalid' }, { password: 'password', confirmation: 'password' }, { password: '12345678', confirmation: '12345678' }, { confirmation: 'different' }, { terms: [true,false,true] }]) assert.notEqual(validateSignup({ ...valid, ...patch }), '');
});

test('missing names, invalid ages and missing required selections cannot proceed', () => {
  for (const patch of [{ name: '   ' }, { age: 'abc' }, { age: 0 }, { age: 121 }, { age: 20.5 }, { gender: '' }]) assert.notEqual(validateStep('profile', { ...sample, ...patch }), '');
  for (const [route, key] of [['plant','plantName'],['plant','plantType'],['duration','duration'],['mastery','mastery']]) assert.notEqual(validateStep(route, { ...sample, [key]: '' }), '');
  assert.notEqual(validateStep('problems', { ...sample, problems: [] }), '');
});

test('multi-select keeps real problems together and handles no-problem exclusivity', () => {
  let problems = toggleProblem([], '잎 끝이 말라요');
  problems = toggleProblem(problems, '과습이 걱정돼요');
  assert.equal(problems.length, 2);
  assert.deepEqual(toggleProblem(problems, '특별히 없어요'), ['특별히 없어요']);
  assert.deepEqual(toggleProblem(['특별히 없어요'], '잎 끝이 말라요'), ['잎 끝이 말라요']);
  assert.deepEqual(toggleProblem(['잎 끝이 말라요'], '잎 끝이 말라요'), []);
});

test('stored drafts exclude passwords, email and unrelated data', () => {
  assert.deepEqual(serializableDraft({ ...sample, email: 'private@example.com', password: 'secret', confirmation: 'secret', token: 'secret' }), sample);
});

test('automatic stages retain the original Figma timing and reach the right endpoints', () => {
  assert.equal(ROUTES.setup.after, 2500);
  assert.equal(ROUTES.searching.after, 4000);
  assert.equal(ROUTES.paired.after, 1200);
  assert.equal(ROUTES.scanning.after, undefined, 'camera capture controls scan completion');
  assert.equal(ROUTES.scanned.after, 3000);
  let route = 'setup';
  const visited = [];
  while (ROUTES[route].after) { assert.ok(!visited.includes(route)); visited.push(route); route = ROUTES[route].next; }
  assert.deepEqual(visited, ['setup','searching','paired']);
  assert.equal(route, 'scan');
  assert.equal(ROUTES.scanned.next, 'done');
});

test('mobile scaling preserves 402:874 geometry at common phone widths', () => {
  for (const width of [320,360,375,390,393,402,430]) {
    const scale = scaleForWidth(width);
    assert.ok(Math.abs(402 * scale - width) < .000001);
    assert.ok(Math.abs((874 * scale) / width - 874 / 402) < .000001);
  }
});

const screens = [
  ['start', StartScreen, { onStart: noop }],
  ['signup', AuthScreen, { mode: 'signup', navigate: noop, openInfo: noop }],
  ['login', AuthScreen, { mode: 'login', navigate: noop, openInfo: noop }],
  ['profile', ProfileScreen, { onBack: noop, onContinue: noop }],
  ...['plant','duration','mastery','problems'].map(route => [route, QuestionnaireScreen, { route, draft: sample, updateDraft: noop, navigate: noop }]),
  ...['setup','done'].map(route => [route, CompletionScreen, { route, draft: sample, updateDraft: noop, navigate: noop }]),
  ...['searching','paired'].map(route => [route, DeviceScreen, { route }]),
  ...['scan','scanning','scanned'].map(route => [route, ScanScreen, { route, navigate: noop, askSkip: noop }]),
  ['home', HomeArrival, { draft: sample }],
  ['home-sound', HomeSoundScreen, { navigate: noop }],
  ['home-sound-off', HomeSoundScreen, { route: 'home-sound-off', navigate: noop }],
];

for (const [route, Component, props] of screens) test('React renders ' + route + ' with its exact frame ID and non-empty local assets', () => {
  const html = renderToStaticMarkup(React.createElement(Component, props));
  assert.ok(html.includes('data-node-id="' + ROUTES[route].node + '"'));
  assert.ok(!/src="(?:undefined|null|https?:)/.test(html));
  const assets = [...html.matchAll(/<img[^>]*src="\.\/assets\/([^"?]+)"/g)].map(m => m[1]);
  assert.ok(assets.length >= 2);
  for (const url of assets) {
    const [name, fragment] = url.split('#');
    const file = path.join(root, 'public/assets', name);
    assert.ok(fs.statSync(file).size > 0, name);
    if (fragment) assert.ok(fs.readFileSync(file, 'utf8').includes(`id="${fragment}"`), url);
  }
  for (const match of html.matchAll(/<img\b([^>]+)>/g)) {
    const attributes = match[1];
    const name = attributes.match(/src="\.\/assets\/([^"#?]+)/)?.[1];
    if (!name?.endsWith('.svg')) continue;
    const svg = fs.readFileSync(path.join(root,'public/assets',name),'utf8');
    for (const dimension of ['width','height']) {
      const rendered = attributes.match(new RegExp('(?:^|\\s)' + dimension + '="([^"]+)"'))?.[1];
      const original = svg.match(new RegExp('<svg[^>]*\\b' + dimension + '="([^"]+)"'))?.[1];
      if (rendered && original) assert.equal(Number(rendered), Number(original), name + ' ' + dimension);
    }
  }
  if (!route.startsWith('home')) {
    assert.ok(html.includes('status-bar.svg'));
    assert.ok(html.includes('home-indicator.svg'));
  } else {
    assert.ok(!html.includes('status-bar.svg'), 'page must not duplicate shared header');
    assert.ok(!html.includes('home-indicator.svg'), 'page must not duplicate shared footer');
  }
});

test('the actual root app resolves every route and produces the intended screen', () => {
  globalThis.sessionStorage = { getItem: () => JSON.stringify(sample) };
  try {
    for (const [route, settings] of Object.entries(ROUTES)) {
      globalThis.location = { hash: '#' + settings.path, search: '?width=375' };
      const html = renderToStaticMarkup(React.createElement(App));
      assert.ok(html.includes(settings.node ? 'data-node-id="' + settings.node + '"' : 'data-route="' + route + '"'), route);
      assert.ok(html.includes('375px'), route);
    }
  } finally { delete globalThis.location; delete globalThis.sessionStorage; }
});

test('plant search filters partial names and supports a manual value without losing the draft', () => {
  const partial = renderToStaticMarkup(React.createElement(QuestionnaireScreen, { route: 'plant', draft: { ...sample, plantType: '몬' }, updateDraft: noop, navigate: noop }));
  assert.ok(partial.includes('검색 결과'));
  assert.ok(partial.includes('몬스테라'));
  assert.ok(!partial.includes('>고무나무<'));
  const manual = { ...sample, plantType: '다른 식물' };
  assert.equal(validateStep('plant', manual), '');
});

test('scan skip modal exposes both decisions and the original Figma modal', () => {
  const html = renderToStaticMarkup(React.createElement(Modal, { type: 'skip', onClose: noop, onSkip: noop }));
  assert.ok(html.includes('884:15721'));
  assert.ok(html.includes('role="dialog"'));
  assert.ok(html.includes('스캔 없이 시작하기'));
  assert.ok(html.includes('스캔 시작하기'));
});

test('sound screen starts with power on, 60 percent volume, one selected sound and two locked sounds', () => {
  const html = renderToStaticMarkup(React.createElement(HomeSoundScreen, { navigate: noop }));
  assert.ok(html.includes('role="switch"'));
  assert.ok(html.includes('aria-checked="true"'));
  assert.ok(html.includes('value="60"'));
  assert.equal((html.match(/aria-pressed="true"/g) || []).length, 1);
  assert.equal((html.match(/class="sound-item locked-sound/g) || []).length, 2);
});

test('power off stops playback, preserves volume and prevents all playback/volume actions', () => {
  const configured = soundReducer(INITIAL_SOUND, { type: 'volume', value: 80 });
  const off = soundReducer(configured, { type: 'power', enabled: false });
  assert.equal(off.enabled, false);
  assert.equal(off.playing, null);
  assert.equal(off.volume, 80);
  assert.equal(soundReducer(off, { type: 'play', index: 2 }), off);
  assert.equal(soundReducer(off, { type: 'volume', value: 20 }), off);
  const on = soundReducer(off, { type: 'power', enabled: true });
  assert.equal(on.volume, 80);
  assert.equal(on.playing, 0);
});

test('off screen renders the original off toggle and disabled controls without a playing marker', () => {
  const html = renderToStaticMarkup(React.createElement(HomeSoundScreen, { route: 'home-sound-off', navigate: noop }));
  assert.ok(html.includes('884:15614'));
  assert.ok(html.includes('aria-checked="false"'));
  assert.ok(html.includes('sound-toggle-off.svg'));
  assert.ok(html.includes('is-sound-off'));
  assert.ok(!html.includes('aria-pressed="true"'));
  assert.ok(!html.includes('바디필로우에서 재생 중'));
  assert.equal((html.match(/ disabled=""/g) || []).length, 7);
});

test('shared header and footer are viewport siblings of scroll content, with usable back/home controls', () => {
  const asset = name => './assets/' + name;
  const header = React.createElement(AppHeader, { asset, title: '호흡 소리', onBack: noop });
  const footer = React.createElement(AppFooter, { asset, activeTab: 'home', onTabChange: noop });
  const page = React.createElement('section', null, '본문');
  const viewport = AppViewport({ children: page, header, footer, logicalHeight: 874 });
  assert.equal(viewport.props.children[0].props['data-layout'], 'scroll-content');
  assert.equal(viewport.props.children[0].props.children, page);
  assert.equal(viewport.props.children[1], header);
  assert.equal(viewport.props.children[2], footer);
  const html = renderToStaticMarkup(header) + renderToStaticMarkup(footer);
  assert.ok(html.includes('홈으로 돌아가기'));
  assert.ok(html.includes('aria-current="page"'));
  assert.equal((html.match(/status-bar.svg/g) || []).length, 2); // image and React preload
});

test('complete standalone document has no external asset dependency', () => {
  const html = fs.readFileSync(path.join(root,'saerock-preview.html'),'utf8');
  assert.equal((html.match(/<script type="module">/g) || []).length, 1);
  assert.equal((html.match(/<\/script>/g) || []).length, 1);
  assert.ok(html.includes('data:font/woff2;base64,'));
  assert.ok(html.includes('const EMBEDDED_ASSETS = '));
  assert.ok(!/<(?:img|script|link)[^>]*(?:src|href)="https?:/.test(html));
  const module = html.match(/<script type="module">([\s\S]*?)<\/script>/)[1];
  assert.ok(!/^import /m.test(module));
  assert.ok(!/ASSETS\s*\+/.test(module));
});

test('GNB asset viewport contains the complete shadow filter and fits inside the app footer', () => {
  const svg = fs.readFileSync(path.join(root,'public/assets/home-nav-shadow.svg'),'utf8');
  const viewBox = svg.match(/viewBox="([^"]+)"/)[1].split(/\s+/).map(Number);
  const filter = svg.match(/<filter\b[^>]*>/)[0];
  const value = name => Number(filter.match(new RegExp('\\b'+name+'="([^"]+)"'))[1]);
  assert.ok(value('x') >= viewBox[0]);
  assert.ok(value('y') >= viewBox[1]);
  assert.ok(value('x') + value('width') <= viewBox[0] + viewBox[2]);
  assert.ok(value('y') + value('height') <= viewBox[1] + viewBox[3]);
  assert.ok(30.5 - 28 >= 0);
  assert.ok(30.5 - 28 + viewBox[2] <= 402);
  assert.ok(24 - 24 >= 0);
  assert.ok(24 - 24 + viewBox[3] <= 142);
});
