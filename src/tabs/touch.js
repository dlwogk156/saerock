import React from '../../vendor/react.mjs';
import { AppHeader, AppFooter, AppViewport } from '../layout.js';
import { ROUTES } from '../flow.js';
import { restoreTouchState, touchReducer } from './touch-flow.js';
import { TouchAnalysis, TouchJournal, TouchCalendar, TouchPeriodDialog, TouchShareDialog } from './touch-pages.js';
import { createTouchCache } from './touch-cache.js';

// touch 탭 (Figma DTjeQ122nMk4w9nyL8sCd1 · 1129 프로토타입)
// 이 파일은 화면만 그립니다. 라우터·루트는 App.js 통합 때 연결합니다.
const h = React.createElement;
const { useState, useEffect, useRef } = React;

export const TOUCH_ROUTES = Object.fromEntries(Object.entries(ROUTES).filter(([, value]) => value.path.startsWith('/touch')).map(([key, value]) => [value.path, { ...value, key }]));
export const TOUCH_OVERLAY_PARENTS = { 'touch-week-select': 'touch-weekly', 'touch-month-select': 'touch-monthly', 'touch-journal-share': 'touch-journal-detail' };

// Translate the collaborator's path-based navigation into existing root keys.
// Unknown destinations stay on the current screen and receive an honest notice.
export function touchNavigationTarget(path) {
  const normalized = String(path || '').replace(/^#/, '').split('?')[0].replace(/\/$/, '') || '/';
  return Object.keys(ROUTES).find(key => ROUTES[key].path === normalized) || null;
}

const DEFAULT_PLANT = '오래오래사라라';
const DEFAULT_NAME = '다람';

// ---- 공통 조각 ----------------------------------------------------------

// TAB (884:15754, 상단(화이트)) — 헤더 아래 고정. 원본 연결: 새순일지 → 성장일지, 오늘기록 → 달력기록
const TABS = [
  ['dashboard', '대시보드', '/touch'],
  ['journal', '새순일지', '/touch/journal'],
  ['record', '오늘기록', '/touch/calendar'],
];
function TouchTabs({ active, navigate }) {
  return h('nav', { className: 'touch-tabs', 'aria-label': 'touch 하위 메뉴', 'data-node-id': '884:15754' },
    ...TABS.map(([key, label, path]) => h('button', {
      key, type: 'button', className: 'touch-tab' + (active === key ? ' is-active' : ''),
      'aria-current': active === key ? 'page' : undefined,
      onClick: () => { if (active !== key) navigate(path); },
    }, label)));
}

function Signal() {
  return h('div', { className: 'touch-signal' },
    h('span', { className: 'touch-signal-dot', 'aria-hidden': true }),
    h('span', null, '현재 교감 중'));
}

// ---- 상호작용 대시보드 (884:15729) ---------------------------------------

// 원 Motion/ 연두 (884:14713~14725): 4단계, 단계마다 Smart animate 1.6s ease-in-out, 반복
function SoundOrb() {
  return h('div', { className: 'touch-orb', 'aria-hidden': true, 'data-node-id': '884:15742' },
    h('i', { className: 'touch-orb-blob is-a' }),
    h('i', { className: 'touch-orb-blob is-b' }),
    h('i', { className: 'touch-orb-blob is-c' }));
}

// 물준횟수 (물결 + 모션) 884:14826 → 14817 → 14835 → 14844 → 14853
// 0번에서 0.5초 뒤, 이후 각 단계 0.35초 뒤 다음 단계로 0.9초 동안 전환 (cubic-bezier .34,1.25,.64,1)
const WATER_STEPS = [
  { value: 0, opacity: .6, top: 226, height: 4, front: [-89, 228], back: [0, 226], valueTop: 161 },
  { value: 1, top: 200, height: 30, front: [-74, 200], back: [-15, 202], valueTop: 135 },
  { value: 2, top: 180, height: 50, front: [-59, 182], back: [-30, 180], valueTop: 115 },
  { value: 3, top: 160, height: 70, front: [-44, 160], back: [-45, 162], valueTop: 95 },
  { value: 4, top: 140, height: 90, front: [-29, 142], back: [-60, 140], valueTop: 75 },
];
const WATER_DELAYS = [500, 350, 350, 350];
const WATER_DURATION = 900;

const CARE_COUNTS = [['물 준 횟수', 4], ['분갈이', 1], ['잎 닦아주기', 2], ['창문 열어주기', 5]];

function WaterCount({ asset }) {
  const [metric, setMetric] = useState(0);
  const [label, count] = CARE_COUNTS[metric];
  const [step, setStep] = useState(0);
  useEffect(() => {
    if (typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches) { setStep(WATER_STEPS.length - 1); return undefined; }
    const timers = []; let at = 0;
    WATER_DELAYS.forEach((delay, index) => {
      at += delay; timers.push(setTimeout(() => setStep(index + 1), at)); at += WATER_DURATION;
    });
    return () => timers.forEach(clearTimeout);
  }, []);
  const s = WATER_STEPS[metric === 0 ? step : Math.min(count, WATER_STEPS.length - 1)];
  return h('button', { type: 'button', className: 'touch-water touch-glass', 'data-node-id': '884:15749',
    'aria-label': `이번 주 ${label} ${count}회. 다음 돌봄 항목 보기`,
    onClick: () => setMetric(value => (value + 1) % CARE_COUNTS.length) },
    h('span', { className: 'touch-card-title touch-water-title' }, label),
    h('span', { className: 'touch-care-next', 'aria-hidden': true }, '›'),
    h('span', { className: 'touch-water-clip', style: { top: s.top, height: s.height, opacity: s.opacity ?? 1 } },
      h('img', { className: 'touch-wave', src: asset('touch/wave-back.svg'), width: 300, height: 221, alt: '', draggable: false, style: { left: s.back[0], top: s.back[1] - s.top } }),
      h('img', { className: 'touch-wave', src: asset('touch/wave-front.svg'), width: 300, height: 211, alt: '', draggable: false, style: { left: s.front[0], top: s.front[1] - s.top } })),
    h('span', { className: 'touch-water-value', style: { top: s.valueTop }, 'aria-hidden': true }, metric === 0 ? s.value : count));
}

// 창문그래프 v1(884:13210) ↔ v2(884:13248): 누르면 Smart animate 0.3s ease-out
const WINDOW_DAYS = [['토', 141, 10], ['일', 93, 40], ['월', 93, 60], ['화', 123, 40], ['수'], ['목', 128, 10], ['금']];
function WindowGraph() {
  const [open, setOpen] = useState(false);
  return h('button', {
    type: 'button', className: 'touch-window touch-glass' + (open ? ' is-open' : ''), 'data-node-id': '884:15750',
    'aria-expanded': open, 'aria-label': '창문 개방 시간, 평균 3시간', onClick: () => setOpen(value => !value),
  },
    h('span', { className: 'touch-card-title touch-window-title' }, '창문 개방 시간'),
    ...WINDOW_DAYS.map(([day, top, height], index) => h('span', { key: day, className: 'touch-window-day', style: { left: 17 + index * 22.143 }, 'aria-hidden': true },
      h('i', { className: 'touch-window-track' }),
      top ? h('i', { className: 'touch-window-fill', style: { top: top - 47, height } }) : null,
      h('b', null, day))),
    h('span', { className: 'touch-window-average' }, '평균 ', h('em', null, '3시간'), h('span', { className: 'touch-window-more' }, ' 개방하고 있어요')));
}

function Dashboard({ navigate, draft, asset }) {
  const plant = String(draft?.plantName || '').trim() || DEFAULT_PLANT;
  const name = String(draft?.name || '').trim() || DEFAULT_NAME;
  return h('section', { className: 'touch-page touch-dashboard', 'data-node-id': '884:15729', 'data-route': '/touch' },
    h('h2', { className: 'touch-section-title' }, '새록필로우의 교감'),
    h('button', { type: 'button', className: 'touch-breath-card', 'data-node-id': '884:15732', 'aria-label': plant + '의 현재 호흡 패턴, 주간 호흡 패턴 분석 보기', onClick: () => navigate('/touch/weekly') },
      h('span', { className: 'touch-breath-mask', 'aria-hidden': true },
        h('video', { src: asset('touch/breath.mp4'), poster: asset('touch/breath-poster.webp'), autoPlay: true, muted: true, loop: true, playsInline: true, preload: 'auto' })),
      h('span', { className: 'touch-card-heading' }, plant + '의 ', h('br'), '현재 호흡 패턴'),
      h(Signal),
      h('img', { className: 'touch-breath-arrow', src: asset('touch/arrow-right-white.svg'), width: 30, height: 30, alt: '', draggable: false })),
    h('button', { type: 'button', className: 'touch-sound-card', 'data-node-id': '884:15741', 'aria-label': plant + '의 현재 사운드 패턴, 호흡 소리 보기', onClick: () => navigate('/home/sound') },
      h(SoundOrb),
      h('span', { className: 'touch-card-heading' }, plant, h('em', null, '의 ', h('br'), '현재 사운드 패턴')),
      h(Signal)),
    h('h2', { className: 'touch-section-title' }, '식집사 ', h('em', null, name), '님의 돌봄'),
    h('div', { className: 'touch-counts' }, h(WaterCount, { asset }), h(WindowGraph)));
}

// ---- 탭 진입점 ------------------------------------------------------------

export function touchRouteInfo(route) {
  const path = String(route || '/touch').split('?')[0].replace(/\/$/, '') || '/touch';
  return TOUCH_ROUTES[path] ? { path, ...TOUCH_ROUTES[path] } : null;
}

export function TouchTab({ route = '/touch', navigate = () => {}, draft = {}, updateDraft, asset = name => './assets/' + name, Character, analysisBack = '/touch', viewportHeight = 874, showToast = () => {} }) {
  const info = touchRouteInfo(route) || { path: '/touch', ...TOUCH_ROUTES['/touch'] };
  const [state, dispatch] = React.useReducer(touchReducer, null, () => { try { return restoreTouchState(JSON.parse(sessionStorage.getItem('saerock.touch') || 'null')); } catch { return restoreTouchState(null); } });
  const cache = useRef(null);
  if (!cache.current) { let storage; try { storage = sessionStorage; } catch { /* Storage can be unavailable. */ } cache.current = createTouchCache(storage); }
  useEffect(() => { cache.current.schedule(state); }, [state]);
  useEffect(() => {
    const flush = () => cache.current.flush();
    const hidden = () => { if (document.visibilityState === 'hidden') flush(); };
    window.addEventListener('pagehide', flush); document.addEventListener('visibilitychange', hidden);
    return () => { flush(); window.removeEventListener('pagehide', flush); document.removeEventListener('visibilitychange', hidden); };
  }, []);
  const parentKey = TOUCH_OVERLAY_PARENTS[info.key], basePath = parentKey ? ROUTES[parentKey].path : info.path;
  const analysis = basePath === '/touch/weekly' || basePath === '/touch/monthly';
  const active = basePath.startsWith('/touch/journal') ? 'journal' : basePath.startsWith('/touch/calendar') ? 'record' : 'dashboard';
  const page = analysis ? h(TouchAnalysis, { monthly: basePath === '/touch/monthly', draft, asset, state, dispatch, navigate })
    : basePath.startsWith('/touch/journal') ? h(TouchJournal, { key: basePath, detail: basePath === '/touch/journal/3', draft, asset, navigate, Character })
    : basePath === '/touch/calendar' ? h(TouchCalendar, { draft, state, dispatch, asset, showToast })
    : h(Dashboard, { navigate, draft, asset, updateDraft });
  const viewport = h(AppViewport, {
    logicalHeight: viewportHeight,
    header: h(React.Fragment, null,
      h(AppHeader, { brand: !analysis, title: '호흡 패턴 분석', backLabel: analysisBack === '/touch' ? 'Touch로 돌아가기' : '홈으로 돌아가기', onBack: () => navigate(analysisBack), asset }),
      !analysis ? h(TouchTabs, { active, navigate }) : null),
    footer: h(AppFooter, {
      asset, activeTab: 'touch', availableTabs: ['home', 'touch', 'around', 'my'],
      navigationAsset: 'touch/touch-nav-shadow.svg', onTabChange: tab => { if (tab !== 'touch') navigate('/' + tab); else if (info.path !== '/touch') navigate('/touch'); },
    }),
  }, page);
  const dialog = info.key === 'touch-journal-share' ? h(TouchShareDialog, { asset, draft, navigate, viewportHeight, showToast })
    : parentKey ? h(TouchPeriodDialog, { key: info.key, monthly: info.key === 'touch-month-select', state, dispatch, navigate, viewportHeight }) : null;
  return h('div', { 'data-route': info.key, style: { position: 'relative', height: viewportHeight } }, h('div', { inert: parentKey ? true : undefined }, viewport), dialog);
}
