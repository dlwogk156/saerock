import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';
import { createHash } from 'node:crypto';
import React from '../vendor/react.mjs';
import { TouchTab, touchNavigationTarget, touchRouteInfo } from '../src/tabs/touch.js';
import { App } from '../src/App.js';
import { resolveRoute } from '../src/flow.js';
import { INITIAL_TOUCH, validTouchDate, moveTouchDay, moveTouchMonth, touchCalendarDays, touchWeeksInMonth, restoreTouchState, touchReducer } from '../src/tabs/touch-flow.js';
import { TOUCH_YEAR_MONTHS } from '../src/tabs/touch-chart-data.js';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = name => fs.readFileSync(path.join(root, name), 'utf8');
const cache = {};
function serverModule(name) {
  if (name === 'react') return React;
  if (cache[name]) return cache[name];
  const filename = name === 'react-dom' ? 'react-dom.production.cjs' : 'react-dom-server-legacy.browser.production.cjs';
  const module = { exports: {} }; cache[name] = module.exports;
  vm.runInNewContext(read('tests/vendor/' + filename), { module, exports: module.exports, require: serverModule, TextEncoder, TextDecoder, console });
  return module.exports;
}
const { renderToStaticMarkup } = serverModule('react-dom/server');
const sample = { name: '민아', plantName: '우리 식물' };

test('Touch path adapter reaches existing tabs and sound without treating missing screens as onboarding', () => {
  assert.equal(resolveRoute('#/touch'), 'touch');
  assert.equal(touchRouteInfo('/touch/').node, '884:15729');
  for (const [path, target] of [['/touch', 'touch'], ['/home', 'home'], ['/home/sound', 'home-sound'], ['/around', 'around'], ['/my', 'my']]) assert.equal(touchNavigationTarget(path), target);
  for (const [path, target] of [['/touch/weekly', 'touch-weekly'], ['/touch/monthly', 'touch-monthly'], ['/touch/journal', 'touch-journal'], ['/touch/calendar', 'touch-calendar'], ['/touch/journal/3', 'touch-journal-detail']]) assert.equal(touchNavigationTarget(path), target);
  assert.equal(touchNavigationTarget('/touch/missing'), null);
});

test('root Touch has one viewport, header and footer, personalized copy and enabled four-tab navigation', () => {
  globalThis.location = { hash: '#/touch', search: '?width=375' };
  globalThis.sessionStorage = { getItem: () => JSON.stringify(sample) };
  try {
    const html = renderToStaticMarkup(React.createElement(App));
    for (const part of ['viewport', 'header', 'footer']) assert.equal((html.match(new RegExp('data-layout="' + part + '"', 'g')) || []).length, 1, part);
    assert.ok(html.includes('민아'));
    assert.ok(html.includes('우리 식물'));
    assert.ok(html.includes('touch/touch-nav-shadow.svg'));
    for (const tab of ['home', 'touch', 'around', 'my']) {
      const button = html.match(new RegExp('<button[^>]*aria-label="' + tab + '"[^>]*>'))?.[0];
      assert.ok(button, tab);
      assert.ok(!button.includes('disabled'), tab);
    }
    assert.ok(html.includes('muted=""'));
    assert.ok(html.includes('playsInline=""'));
  } finally { delete globalThis.location; delete globalThis.sessionStorage; }
});

test('Touch media and shadow assets remain local and keep complete shadow geometry', () => {
  const html = renderToStaticMarkup(React.createElement(TouchTab));
  for (const [, name] of html.matchAll(/(?:src|poster)="\.\/assets\/([^"]+)"/g)) assert.ok(fs.statSync(path.join(root, 'public/assets', name)).size > 0, name);
  const svg = read('public/assets/touch/touch-nav-shadow.svg');
  assert.ok(svg.includes('width="397" height="136" viewBox="0 -6 397 136"'));
  assert.ok(svg.includes('fill-opacity="0.9"'));
});

test('single-file HTML includes exact MP4 bytes, valid embedded mask URLs and isolated module scope', () => {
  const html = read('saerock-touch-preview.html');
  assert.ok(html.includes('location.hash = "/touch"'));
  const data = html.match(/"touch\/breath.mp4": "data:video\/mp4;base64,([A-Za-z0-9+/=]+)"/)?.[1];
  assert.ok(data);
  const digest = bytes => createHash('sha256').update(bytes).digest('hex');
  assert.equal(digest(Buffer.from(data, 'base64')), digest(fs.readFileSync(path.join(root, 'public/assets/touch/breath.mp4'))));
  assert.ok(!/\.\.\/data:|url\(['"]?(?:\.\.\/)+assets\//.test(html));
  assert.ok(!/<script[^>]+src=|<link[^>]+stylesheet/.test(html));
  const code = html.match(/<script type="module">([\s\S]*?)<\/script>/)?.[1];
  assert.ok(code);
  assert.doesNotThrow(() => new vm.Script(code));
});

test('calendar and period selection handle leap years, month boundaries and original full-week choices', () => {
  assert.equal(validTouchDate('2026-02-29'), false);
  assert.equal(validTouchDate('2024-02-29'), true);
  assert.equal(moveTouchDay('2026-12-31', 1), '2027-01-01');
  assert.equal(moveTouchDay('2024-03-01', -1), '2024-02-29');
  assert.equal(moveTouchMonth('2026-01', -1), '2025-12');
  assert.equal(touchCalendarDays('2024-02').filter(Boolean).length, 29);
  assert.deepEqual(touchWeeksInMonth('2026-11'), ['2026-11-02', '2026-11-09', '2026-11-16', '2026-11-23']);
});

test('daily notes and condition save independently and restore without overwriting other dates', () => {
  let state = restoreTouchState(null);
  state = touchReducer(state, { type: 'note', date: INITIAL_TOUCH.date, value: '  새순을 발견했어요  ' });
  state = touchReducer(state, { type: 'condition', date: INITIAL_TOUCH.date, value: '아주 좋아요' });
  state = touchReducer(state, { type: 'note', date: '2026-11-27', value: '두번째 기록' });
  assert.deepEqual(state.entries['2026-11-26'], { note: '새순을 발견했어요', condition: '아주 좋아요' });
  assert.equal(state.entries['2026-11-27'].note, '두번째 기록');
  assert.deepEqual(restoreTouchState(JSON.parse(JSON.stringify(state))), state);
  state = touchReducer(state, { type: 'note', date: INITIAL_TOUCH.date, value: '' });
  assert.equal(state.entries['2026-11-26'].condition, '아주 좋아요');
  assert.equal(state.entries['2026-11-26'].note, '');
  assert.equal(touchReducer(state, { type: 'condition', date: INITIAL_TOUCH.date, value: 'invalid' }), state);
  const sanitized = restoreTouchState({ ...state, password: 'secret', entries: { ...state.entries, '2026-02-29': { note: 'invalid' }, '2026-11-28': { note: 'a'.repeat(600) } } });
  assert.ok(!JSON.stringify(sanitized).includes('secret'));
  assert.equal(sanitized.entries['2026-11-28'].note.length, 500);
  assert.ok(!sanitized.entries['2026-02-29']);
});

for (const route of ['/touch/weekly', '/touch/monthly', '/touch/weekly/select', '/touch/monthly/select', '/touch/journal', '/touch/journal/3', '/touch/journal/3/share', '/touch/calendar']) test('Touch screen renders local assets and one shared viewport: ' + route, () => {
  const html = renderToStaticMarkup(React.createElement(TouchTab, { route, draft: sample }));
  assert.equal((html.match(/data-layout="viewport"/g) || []).length, 1);
  assert.equal((html.match(/data-layout="footer"/g) || []).length, 1);
  assert.ok(!/src="(?:undefined|null|https?:)/.test(html));
  for (const [, name] of html.matchAll(/(?:src|poster)="\.\/assets\/([^"]+)"/g)) assert.ok(fs.statSync(path.join(root, 'public/assets', name)).size > 0, name);
  if (route.endsWith('select') || route.endsWith('share')) { assert.ok(html.includes('aria-modal="true"')); assert.ok(html.includes('inert=""')); }
  if (route === '/touch/calendar') assert.equal((html.match(/aria-label="2026년 11월 \d+일/g) || []).length, 30);
});

test('yearly chart restores twelve original guide and label coordinates without compressing its curve', () => {
  const source = JSON.parse(read('scripts/touch-year-layout.json'));
  const labels = source.children.filter(node => node.type === 'TEXT' && node.name.endsWith('월'));
  assert.equal(TOUCH_YEAR_MONTHS.length, 12);
  for (let i = 0; i < 12; i++) {
    assert.equal(TOUCH_YEAR_MONTHS[i].label, labels[i].name);
    assert.equal(TOUCH_YEAR_MONTHS[i].x, labels[i].x);
    assert.equal(TOUCH_YEAR_MONTHS[i].y, labels[i].y);
  }
  const svg = read('public/assets/touch/yearly-graph-full.svg');
  assert.ok(svg.includes('width="800" height="184" viewBox="0 0 800 184"'));
  assert.equal((svg.match(/data-node-id=/g) || []).length, 12);
  const originalPaths = [...read('public/assets/touch/yearly-graph.svg').matchAll(/<path\b[^>]*d="([^"]+)"/g)].map(match => match[1]);
  for (const curve of originalPaths.slice(5, 8)) assert.ok(svg.includes(curve));
  const html = renderToStaticMarkup(React.createElement(TouchTab, { route: '/touch/monthly' }));
  assert.ok(html.includes('class="touch-year-scroll" role="region"'));
  assert.ok(html.includes('tabindex="0"'));
  for (let month = 1; month <= 12; month++) assert.ok(html.includes(`>${month}월</span>`));
});

test('orange orb preserves original fills and four 1600ms transitions with 10ms holds and reduced motion', () => {
  const svg = read('public/assets/touch/analysis-orange-orb.svg');
  const source = read('public/assets/touch/analysis-orange-orb-source.svg');
  for (const fill of [...source.matchAll(/fill="(#[A-Fa-f0-9]+)"/g)].map(match => match[1])) assert.ok(svg.includes(`fill="${fill}"`));
  assert.equal((svg.match(/6\.44s ease-in-out infinite/g) || []).length, 3);
  assert.ok(svg.includes('25%, 25.15527950%'));
  assert.ok(svg.includes('prefers-reduced-motion: reduce'));
  assert.ok(svg.includes('animation: none !important'));
});

test('journal reuses the same animated source component as onboarding and retains Figma dimensions', () => {
  globalThis.location = { hash: '#/touch/journal', search: '' };
  globalThis.sessionStorage = { getItem: () => null };
  try {
    const html = renderToStaticMarkup(React.createElement(App));
    assert.ok(html.includes('class="touch-journal-character"'));
    for (const part of ['face', 'eye1', 'eye2', 'leaf']) assert.ok(html.includes('character-' + part + '.svg'));
    assert.ok(html.includes('touch/journal-summary-background.svg'));
  } finally { delete globalThis.location; delete globalThis.sessionStorage; }
});

test('condition text swipes snap to a matching triangular tip and stop at both ends', async () => {
  const { touchConditionSlide, TouchConditionControl } = await import('../src/tabs/touch-condition.js');
  assert.equal(touchConditionSlide(1, -75), 2);
  assert.equal(touchConditionSlide(1, 75), 0);
  assert.equal(touchConditionSlide(1, 12), 1);
  assert.equal(touchConditionSlide(0, 150), 0);
  assert.equal(touchConditionSlide(2, -150), 2);
  for (const [index, value] of ['불안정해요', '양호해요', '아주 좋아요'].entries()) {
    const html = renderToStaticMarkup(React.createElement(TouchConditionControl, { value, onChange() {} }));
    assert.ok(html.includes(`aria-valuenow="${index + 1}"`));
    assert.ok(html.includes(`aria-valuetext="${value}"`));
    assert.ok(html.includes(`rotate(${-(index - 1) * 120}deg)`));
  }
});

test('all visitors receive deterministic reports and archive entries; personal fields override individually', async () => {
  const { touchDemoReport, touchDemoEntry, touchVisibleEntry } = await import('../src/tabs/touch-demo.js');
  for (const month of ['2026-02', '2026-10', '2026-11', '2026-12', '2027-01']) {
    assert.deepEqual(touchDemoReport(month, true), touchDemoReport(month, true));
    assert.equal(touchDemoReport(month, true).days.length, touchCalendarDays(month).filter(Boolean).length);
    assert.ok(touchDemoEntry(month + '-01').note.length > 0);
  }
  const date = '2026-11-01', fixture = touchDemoEntry(date);
  assert.deepEqual(touchVisibleEntry({ [date]: { condition: '아주 좋아요' } }, date), { ...fixture, condition: '아주 좋아요' });
  assert.equal(touchVisibleEntry({ [date]: { note: '' } }, date).note, '');
  assert.deepEqual(touchDemoEntry(date), fixture);
  assert.equal(touchDemoEntry('2026-02-29'), null);
  assert.equal(touchDemoReport('2026-10', true).stability, 80);
  assert.equal(touchDemoReport('2026-11-16', false).sleep, 436);
});

test('unsaved notes survive restore and date changes without becoming committed archive records', () => {
  let state = touchReducer(restoreTouchState(null), { type: 'draft-note', date: '2026-11-26', value: '  아직 작성 중이에요\n' });
  state = touchReducer(state, { type: 'date', value: '2026-11-27' });
  state = restoreTouchState(JSON.parse(JSON.stringify(state)));
  assert.equal(state.drafts['2026-11-26'], '  아직 작성 중이에요\n');
  assert.equal(state.entries['2026-11-26'], undefined);
  state = touchReducer(state, { type: 'note', date: '2026-11-26', value: state.drafts['2026-11-26'] });
  assert.equal(state.entries['2026-11-26'].note, '아직 작성 중이에요');
  assert.equal(state.drafts['2026-11-26'], undefined);
  const sanitized = restoreTouchState({ drafts: { 'bad-date': 'ignore', '2026-11-26': 'x'.repeat(600) }, password: 'secret' });
  assert.equal(sanitized.drafts['bad-date'], undefined);
  assert.equal(sanitized.drafts['2026-11-26'].length, 500);
  assert.ok(!JSON.stringify(sanitized).includes('secret'));
});

test('typing cache coalesces writes, flushes latest text on exit and tolerates blocked storage', async () => {
  const { createTouchCache } = await import('../src/tabs/touch-cache.js');
  const writes = [];
  const cache = createTouchCache({ setItem: (key, value) => writes.push([key, JSON.parse(value)]) });
  for (let i = 0; i < 20; i++) cache.schedule({ drafts: { '2026-11-26': '일지 ' + i } });
  assert.equal(writes.length, 0);
  cache.flush(); cache.flush();
  assert.deepEqual(writes, [['saerock.touch', { drafts: { '2026-11-26': '일지 19' } }]]);
  const blocked = createTouchCache({ setItem() { throw new Error('blocked'); } });
  blocked.schedule({}); assert.doesNotThrow(() => blocked.flush());
});

test('report back target retains home entry through week/month sheets and resets on Touch entry', async () => {
  const { touchAnalysisReturnTarget } = await import('../src/flow.js');
  assert.equal(touchAnalysisReturnTarget('home'), 'home');
  assert.equal(touchAnalysisReturnTarget('home-discomfort'), 'home-discomfort');
  for (const route of ['touch-weekly', 'touch-monthly', 'touch-week-select', 'touch-month-select']) assert.equal(touchAnalysisReturnTarget(route, 'home'), 'home');
  assert.equal(touchAnalysisReturnTarget('touch', 'home'), 'touch');
  const html = renderToStaticMarkup(React.createElement(TouchTab, { route: '/touch/weekly', analysisBack: '/home' }));
  assert.ok(html.includes('aria-label="홈으로 돌아가기"'));
});

test('daily fixtures agree across week/month reports and produce varied annual charts for every visitor', async () => {
  const { touchDemoReport, touchDemoYear } = await import('../src/tabs/touch-demo.js');
  const week = touchDemoReport('2026-11-16', false), month = touchDemoReport('2026-11', true);
  for (const day of week.days) assert.deepEqual(month.days.find(value => value.date === day.date), day);
  assert.equal(week.sleep, Math.round(week.days.reduce((sum, day) => sum + day.sleep, 0) / 7));
  assert.equal(month.discomfort, month.days.reduce((sum, day) => sum + day.discomfort, 0));
  const year = touchDemoYear(2026);
  assert.equal(year.totalDays, 365);
  assert.equal(touchDemoYear(2024).totalDays, 366);
  assert.equal(year.months.length, 12);
  assert.ok(new Set(year.months.map(value => value.stability)).size >= 6);
  assert.ok(new Set(year.months.map(value => value.sleep)).size >= 6);
  assert.deepEqual(touchDemoYear(2026), year);
  assert.notDeepEqual(touchDemoYear(2027).months, year.months);
  for (const value of year.months) assert.ok(value.stability >= 0 && value.stability <= 100);
});
