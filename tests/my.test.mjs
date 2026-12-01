import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import React from '../vendor/react.mjs';
import { MyTab, MyOverlay } from '../src/my.js';
import { AppToast, HomeArrival } from '../src/App.js';
import { INITIAL_MY, restoreMyState, myReducer, formatMyTime, validateMyProfile, validateMyPassword, getMyPlants, selectedMyPlant, myPlantPatch, editMyPlant, removeMyPlant, validateMyPhotoFile, MY_OVERLAY_PARENTS } from '../src/my-flow.js';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const cache = {};
function loadMyServerModule(name) {
  if (name === 'react') return React;
  if (cache[name]) return cache[name];
  const filename = name === 'react-dom' ? 'react-dom.production.cjs' : 'react-dom-server-legacy.browser.production.cjs';
  const module = { exports: {} }; cache[name] = module.exports;
  vm.runInNewContext(fs.readFileSync(path.join(root, 'tests/vendor', filename), 'utf8'), { module, exports: module.exports, require: loadMyServerModule, TextEncoder, TextDecoder, console }, { filename });
  return module.exports;
}
const { renderToStaticMarkup } = loadMyServerModule('react-dom/server');
const noop = () => {};
const asset = name => './assets/' + name;
const sample = { name: '민아', gender: '선택 안 함', age: 27, mastery: '초보 식집사', plantName: '오래오래사라라', plantType: '몬스테라' };

test('notification switches, limits and overnight quiet hours preserve other preferences', () => {
  const initial = restoreMyState(null);
  let state = myReducer(initial, { type: 'toggle-notification', key: 'journal' });
  assert.equal(state.notifications.journal, false);
  assert.equal(state.notifications.discomfort, true);
  state = myReducer(state, { type: 'notification-limit', value: null });
  state = myReducer(state, { type: 'quiet-hours', start: 1410, end: 390 });
  assert.equal(state.notifications.limit, null);
  assert.equal(formatMyTime(state.notifications.start), '오후 11:30');
  assert.equal(formatMyTime(state.notifications.end), '오전 6:30');
  assert.equal(formatMyTime(0), '오전 12:00');
  assert.equal(formatMyTime(720), '오후 12:00');
  for (const action of [{ type: 'notification-limit', value: 10 }, { type: 'quiet-hours', start: 10, end: 30 }, { type: 'quiet-hours', start: 30, end: 30 }]) assert.equal(myReducer(state, action), state);
  assert.deepEqual(initial.notifications, INITIAL_MY.notifications);
});

test('device disconnect/reconnect affects only the chosen device and is reflected on home', () => {
  let state = myReducer(restoreMyState(null), { type: 'device-connection', device: 'stone', connected: false });
  assert.equal(state.devices.stone.connected, false);
  assert.equal(state.devices.pillow.connected, true);
  const home = renderToStaticMarkup(React.createElement(HomeArrival, { draft: sample, myState: state, navigate: noop }));
  assert.ok(home.includes('연결 해제됨'));
  state = myReducer(state, { type: 'device-connection', device: 'stone', connected: true });
  assert.equal(state.devices.stone.connected, true);
  assert.equal(state.devices.pillow.connected, true);
});

test('selected plant editing updates shared home fields and deleting the last plant produces a true empty state', () => {
  const initialPlants = getMyPlants(sample);
  let draft = { ...sample, ...myPlantPatch([...initialPlants, { id: 'second', name: '둘째', type: '필레아', days: 0 }], 'second') };
  assert.equal(selectedMyPlant(draft).id, 'second');
  draft = { ...draft, ...editMyPlant(draft, { name: '새 이름', type: '스투키', location: '책상' }) };
  assert.equal(draft.plantName, '새 이름');
  assert.equal(draft.plantType, '스투키');
  assert.equal(draft.plants[0].name, initialPlants[0].name);
  const home = renderToStaticMarkup(React.createElement(HomeArrival, { draft, navigate: noop }));
  assert.ok(home.includes('새 이름'));
  assert.ok(home.includes('D+0'));
  draft = { ...draft, ...removeMyPlant(draft) };
  assert.equal(draft.plants.length, 1);
  draft = { ...draft, ...removeMyPlant(draft) };
  assert.deepEqual(draft.plants, []);
  assert.equal(selectedMyPlant(draft), null);
  assert.equal(draft.plantName, '');
});

test('profile/password validation rejects invalid values; settings never restore or persist credentials', () => {
  assert.equal(validateMyProfile(sample), '');
  assert.ok(validateMyProfile({ ...sample, name: ' ' }));
  assert.ok(validateMyProfile({ ...sample, age: 0.5 }));
  assert.ok(validateMyProfile({ ...sample, age: 121 }));
  assert.equal(validateMyProfile({ ...sample, age: '' }), '');
  assert.ok(validateMyPassword({ current: '', password: 'Newpass123', confirmation: 'Newpass123' }));
  assert.ok(validateMyPassword({ current: 'Oldpass123', password: 'short', confirmation: 'short' }));
  assert.ok(validateMyPassword({ current: 'Oldpass123', password: 'Newpass123', confirmation: 'wrong' }));
  assert.ok(validateMyPassword({ current: 'Oldpass123', password: 'Oldpass123', confirmation: 'Oldpass123' }));
  assert.equal(validateMyPassword({ current: 'Oldpass123', password: 'Newpass123', confirmation: 'Newpass123' }), '');
  const restored = restoreMyState({ password: 'secret', email: 'secret@example.com', notifications: { start: 'bad', end: -1, limit: 999 }, avatar: 'https://example.com/avatar.png' });
  assert.ok(!JSON.stringify(restored).includes('secret'));
  assert.equal(restored.avatar, null);
  assert.equal(restored.notifications.start, 1380);
  assert.equal(restored.notifications.limit, 3);
  assert.equal(validateMyPhotoFile({ type: 'image/png', size: 1024 }), '');
  assert.ok(validateMyPhotoFile({ type: 'text/plain', size: 100 }));
  assert.ok(validateMyPhotoFile({ type: 'image/png', size: 4 * 1024 * 1024 }));
});

function validateAssets(markup) {
  assert.ok(!/src="(?:undefined|null|https?:)/.test(markup));
  for (const match of markup.matchAll(/<img\b([^>]+)>/g)) {
    const attrs = match[1], name = attrs.match(/src="\.\/assets\/([^"]+)"/)?.[1];
    if (!name) continue;
    assert.ok(fs.statSync(path.join(root, 'public/assets', name)).size > 0, name);
    if (!name.endsWith('.svg')) continue;
    const svg = fs.readFileSync(path.join(root, 'public/assets', name), 'utf8');
    for (const dimension of ['width', 'height']) {
      const actual = attrs.match(new RegExp('(?:^|\\s)' + dimension + '="([^"]+)"'))?.[1];
      const original = svg.match(new RegExp('<svg[^>]*\\b' + dimension + '="([^"]+)"'))?.[1];
      if (actual && original) assert.equal(Number(actual), Number(original), name + ' ' + dimension);
    }
  }
}
for (const route of ['my', 'my-profile', 'my-notifications', 'my-account', 'my-plants', 'my-device', 'my-pillow', 'my-password', 'my-withdraw']) test('My page renders with exact local asset geometry: ' + route, () => {
  const markup = renderToStaticMarkup(React.createElement(MyTab, { route, asset, draft: sample, state: restoreMyState(null), dispatch: noop, updateDraft: noop, navigate: noop, showToast: noop }));
  assert.ok(markup.includes('data-route="' + route + '"'));
  validateAssets(markup);
  if (route === 'my-password') assert.equal((markup.match(/type="password"/g) || []).length, 3);
  if (route === 'my-withdraw') assert.ok(markup.includes('disabled=""'));
});
for (const route of Object.keys(MY_OVERLAY_PARENTS).filter(route => route !== 'my-add-plant')) test('My dialog exposes cancellation and modal semantics: ' + route, () => {
  const markup = renderToStaticMarkup(React.createElement(MyOverlay, { route, logicalHeight: 760, asset, draft: sample, state: restoreMyState(null), dispatch: noop, updateDraft: noop, navigate: noop, Toast: AppToast, onLogout: noop, onWithdraw: noop }));
  assert.ok(markup.includes('role="dialog"'));
  assert.ok(markup.includes('aria-modal="true"'));
  assert.ok(markup.includes('취소'));
  assert.ok(markup.includes('height:760px'));
  validateAssets(markup);
  if (route === 'my-dnd') {
    assert.equal((markup.match(/role="option"/g) || []).length, 96);
    assert.equal((markup.match(/aria-selected="true"/g) || []).length, 2);
  }
});
test('My GNB includes the complete shadow and correct active state', () => {
  const svg = fs.readFileSync(path.join(root, 'public/assets/my-nav-shadow.svg'), 'utf8');
  assert.ok(svg.includes('width="397" height="136" viewBox="0 -6 397 136"'));
  assert.ok(svg.includes('fill-opacity="0.9"'));
});
