import React from '../../vendor/react.mjs';
import { TOUCH_ART } from './touch-assets.js';
import { TOUCH_YEAR_MONTHS } from './touch-chart-data.js';
import { touchDemoEntry, touchVisibleEntry, touchDemoReport, touchDemoYear, touchMinutesLabel } from './touch-demo.js';
import { TouchConditionControl } from './touch-condition.js';
import { INITIAL_TOUCH, TOUCH_CONDITIONS, moveTouchDay, moveTouchMonth, touchWeekLabel, touchMonthLabel, touchCalendarDays, touchWeeksInMonth } from './touch-flow.js';

const th = React.createElement;
const plantName = draft => String(draft?.plantName || '').trim() || '오래오래사라라';
const keeperName = draft => String(draft?.name || '').trim() || '다람';
function TouchArt({ name, asset, label = '', className = '' }) {
  const art = TOUCH_ART[name];
  return th('span', { className: 'touch-original-art ' + className, style: { width: art.w, height: art.h } }, th('img', { src: asset('touch/' + name + '.svg'), width: art.svgWidth, height: art.svgHeight, alt: label, draggable: false, style: { left: art.ink.x - art.box.x, top: art.ink.y - art.box.y } }));
}
function TouchArrow({ direction = 'right', onClick, label, disabled }) {
  return th('button', { type: 'button', className: 'touch-small-arrow is-' + direction, onClick, disabled, 'aria-label': label }, th('svg', { width: 18, height: 18, viewBox: '0 0 18 18', 'aria-hidden': true }, th('path', { d: direction === 'left' ? 'M11 4 6 9l5 5' : 'M7 4l5 5-5 5', fill: 'none', stroke: 'currentColor', strokeWidth: 1.8, strokeLinecap: 'round', strokeLinejoin: 'round' })));
}

function TouchYearGraph({ report }) {
  const values = report.months.map(month => month.stability);
  const points = values.map((value, index) => `${48 + index * 64},${144 - value * 1.15}`).join(' ');
  const onKeyDown = event => {
    const view = event.currentTarget;
    if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) return;
    event.preventDefault();
    const left = event.key === 'Home' ? 0 : event.key === 'End' ? view.scrollWidth - view.clientWidth : view.scrollLeft + (event.key === 'ArrowRight' ? 128 : -128);
    const reduced = typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches;
    view.scrollTo({ left, behavior: reduced ? 'auto' : 'smooth' });
  };
  return th('div', { className: 'touch-year-scroll', role: 'region', 'aria-label': '1월부터 12월까지 연간 분석 그래프, 좌우로 스크롤', tabIndex: 0, onKeyDown },
    th('div', { className: 'touch-year-content' },
      th('svg', { width: 800, height: 184, viewBox: '0 0 800 184', role: 'img', 'aria-label': report.year + '년 월별 안정권 비율 그래프' },
        ...values.map((value, i) => th('line', { key: i, x1: 48 + i * 64, x2: 48 + i * 64, y1: 12, y2: 147, stroke: '#dce8e2', strokeDasharray: '3 4' })),
        th('polyline', { points, fill: 'none', stroke: '#075846', strokeWidth: 2.5, strokeLinejoin: 'round' }),
        ...values.map((value, i) => th('circle', { key: i, cx: 48 + i * 64, cy: 144 - value * 1.15, r: 3, fill: '#008a68' }, th('title', null, `${i + 1}월 안정권 ${value}%`)))),
      ...TOUCH_YEAR_MONTHS.map(month => th('span', { key: month.node, 'data-node-id': month.node, className: 'touch-year-month', style: { left: month.x, top: month.y, width: month.width, height: month.height } }, month.label))));
}

function TouchDailyBreathGraph({ days }) {
  const gradient = React.useId();
  const end = days.length - 1;
  const plotTop = 12, plotHeight = 136;
  const stableThreshold = 75;
  const x = index => 16 + index * 290 / end;
  const y = score => plotTop + (100 - score) * plotHeight / 100;
  const ticks = [0, 6, 13, 20, 27, end].filter((day, index, values) => day <= end && values.indexOf(day) === index);
  return th('article', { className: 'touch-daily-breath touch-glass' },
    th('h3', null, '날짜별 호흡 상태'),
    th('p', { className: 'touch-year-legend' }, th('span', null, '● 안정권'), th('span', null, '● 불안정권')),
    th('svg', { width: 322, height: 172, viewBox: '0 0 322 172', role: 'img', 'aria-label': '선택한 달의 날짜별 호흡 상태' },
      th('defs', null, th('linearGradient', { id: gradient, x2: 0, y2: '100%' },
        th('stop', { offset: '0%', stopColor: '#92dcad' }),
        th('stop', { offset: '15%', stopColor: '#cdeed8' }),
        th('stop', { offset: (100 - stableThreshold) + '%', stopColor: '#fff' }),
        th('stop', { offset: '45%', stopColor: '#fff' }),
        th('stop', { offset: '73%', stopColor: '#f9d8d1' }),
        th('stop', { offset: '100%', stopColor: '#f3a295' }))),
      th('rect', { fill: `url(#${gradient})`, width: 322, height: plotHeight, rx: 14, y: plotTop }),
      th('line', { x1: 12, x2: 310, y1: y(stableThreshold), y2: y(stableThreshold), stroke: '#718d83', strokeOpacity: .65, strokeDasharray: '4 4' }),
      th('polyline', { points: days.map((day, index) => `${x(index)},${y(day.stability)}`).join(' '), fill: 'none', stroke: '#075846', strokeWidth: 2, strokeLinejoin: 'round' }),
      ...days.map((day, index) => th('circle', { key: day.date, cx: x(index), cy: y(day.stability), r: 2.8, fill: day.stability >= stableThreshold ? '#075846' : '#a83d35' },
        th('title', null, `${Number(day.date.slice(-2))}일 · ${day.stability >= stableThreshold ? '안정권' : '불안정권'} ${day.stability}%`))),
      ...ticks.map(index => th('text', { key: index, x: x(index), y: 166, textAnchor: 'middle' }, (index + 1) + '일'))));
}

const BreathBackground = ({ asset }) => {
  const video = React.useRef(null);
  React.useEffect(() => {
    const preference = window.matchMedia('(prefers-reduced-motion: reduce)');
    const sync = () => {
      if (preference.matches) video.current?.pause();
      else video.current?.play().catch(() => {});
    };
    sync();
    preference.addEventListener('change', sync);
    return () => preference.removeEventListener('change', sync);
  }, []);
  const poster = asset('touch/pattern-background.png');
  return th('div', { className: 'touch-pattern-backdrop', style: { backgroundImage: `url('${poster}')` }, 'aria-hidden': true },
    th('video', { ref: video, className: 'touch-pattern-video', src: asset('touch/breath.mp4'),
      poster, muted: true, loop: true, playsInline: true, preload: 'none' }));
};

function TouchBreathWave() {
  const curve = 'M0 106C20 106 22 28 48 28S76 124 103 124S130 30 157 30S184 124 211 124S238 28 264 28S300 106 328 106';
  return th('svg', { className: 'touch-live-wave', width: 328, height: 154, viewBox: '0 0 328 154', role: 'img', 'aria-label': '현재 안정호흡 파형, 6초 주기로 움직이는 애니메이션' },
    ...[28, 76, 124].map(y => th('line', { key: y, x1: 0, x2: 328, y1: y, y2: y, stroke: '#dce8e2', strokeDasharray: '3 5' })),
    th('g', { className: 'touch-breath-motion' },
      th('path', { d: curve + 'L328 154L0 154Z', fill: '#caff0030' }),
      th('path', { d: curve, fill: 'none', stroke: '#8fa79d', strokeWidth: 2 }),
      th('path', { className: 'touch-live-trace', d: curve, fill: 'none', stroke: '#008a68', strokeWidth: 3, strokeLinecap: 'round', pathLength: 100 }),
      th('g', { className: 'touch-live-dot', style: { offsetPath: `path("${curve}")` } }, th('circle', { r: 10, fill: '#caff0066' }), th('circle', { r: 5, fill: '#008a68', stroke: '#fff', strokeWidth: 2 }))));
}

function TouchDemoSleepChart({ report, monthly }) {
  const groups = monthly ? Array.from({ length: Math.ceil(report.days.length / 7) }, (_, i) => report.days.slice(i * 7, i * 7 + 7)) : report.days.map(day => [day]);
  const width = 286 / groups.length;
  return th('div', { className: 'touch-demo-sleep-chart touch-glass' }, th('svg', { width: 362, height: 220, viewBox: '0 0 362 220', role: 'img', 'aria-label': '선택 기간의 수면과 휴식 시간 그래프' },
    ...[0, 3, 6, 9].map(hour => th('g', { key: hour }, th('line', { x1: 48, x2: 338, y1: 170 - hour * 13, y2: 170 - hour * 13, stroke: '#dce8e2', strokeDasharray: '3 4' }), th('text', { x: 36, y: 174 - hour * 13, textAnchor: 'end' }, hour + 'h'))),
    ...groups.map((days, i) => { const sleep = days.reduce((sum, day) => sum + day.sleep, 0) / days.length / 60 * 13, rest = days.reduce((sum, day) => sum + day.rest, 0) / days.length / 60 * 13, x = 51 + width * i; return th('g', { key: days[0].date }, th('rect', { x, y: 170 - sleep, width: width * .4, height: sleep, rx: 5, fill: '#008a68' }), th('rect', { x: x + width * .42, y: 170 - rest, width: width * .24, height: rest, rx: 4, fill: '#caff00' }), th('text', { x: x + width * .33, y: 193, textAnchor: 'middle' }, monthly ? (i + 1) + '주' : ['일', '월', '화', '수', '목', '금', '토'][new Date(days[0].date + 'T12:00:00Z').getUTCDay()])); }),
    th('text', { x: 232, y: 25, fill: '#008a68' }, '● 수면'), th('text', { x: 290, y: 25, fill: '#71983a' }, '● 휴식')));
}

export function TouchAnalysis({ monthly, draft, state, dispatch, navigate, asset }) {
  const period = monthly ? state.month : state.week;
  const report = touchDemoReport(period, monthly);
  const yearReport = monthly ? touchDemoYear(Number(period.slice(0, 4))) : null;
  const previous = touchDemoReport(monthly ? moveTouchMonth(period, -1) : moveTouchDay(period, -7), monthly);
  const difference = (value, suffix) => value === 0 ? '변화 없어요' : (value > 0 ? '▲ +' : '▼ −') + Math.abs(value) + suffix;
  const change = amount => dispatch({ type: monthly ? 'month' : 'week', value: monthly ? moveTouchMonth(period, amount) : moveTouchDay(period, amount * 7) });
  const sectionTitle = th('h2', { className: 'touch-section-title' }, th('em', null, plantName(draft)), '의 호흡 패턴');
  return th('section', { className: 'touch-page touch-analysis' + (monthly ? ' is-monthly' : ''), 'data-node-id': monthly ? '881:23617' : '881:23587' },
    th('div', { className: 'touch-analysis-controls' },
      th('div', { className: 'touch-period-row' }, th(TouchArrow, { direction: 'left', onClick: () => change(-1), label: monthly ? '이전 달' : '이전 주' }),
        th('button', { type: 'button', className: 'touch-period-label', onClick: () => navigate(monthly ? '/touch/monthly/select' : '/touch/weekly/select') }, monthly ? touchMonthLabel(period) : touchWeekLabel(period), th('svg', { width: 16, height: 16, viewBox: '0 0 16 16', 'aria-hidden': true }, th('rect', { x: 2, y: 3, width: 12, height: 11, rx: 2, fill: 'currentColor' }), th('path', { d: 'M5 1v4m6-4v4M2 6h12', stroke: '#f3f7f5', strokeWidth: 1.2 }))),
        th(TouchArrow, { onClick: () => change(1), label: monthly ? '다음 달' : '다음 주' })),
      th('div', { className: 'touch-period-segments', role: 'group', 'aria-label': '분석 기간' }, ...[['주간', '/touch/weekly', !monthly], ['월간', '/touch/monthly', monthly]].map(([label, path, selected]) => th('button', { type: 'button', key: path, 'aria-pressed': selected, className: selected ? 'is-active' : '', onClick: () => navigate(path) }, label)))),
    sectionTitle,
    th(React.Fragment, null,
      th('article', { className: 'touch-pillow-message' + (monthly ? ' is-monthly' : ''), style: { backgroundImage: `url('${asset(monthly ? 'touch/analysis-monthly-background.svg' : 'touch/analysis-weekly-background.svg')}')` } }, th('h3', null, '새록필로우의 한 마디'), th('p', { className: 'touch-speech' }, monthly ? Number(period.slice(5)) + (report.stability >= 75 ? '월은 안정적이었어요' : '월은 조금 더 돌봄이 필요했어요') : th(React.Fragment, null, report.calmDays >= report.days.length / 2 ? '편안하게 쉰 날이 많아요.' : '호흡이 불안정한 날이 많아요.', th('br'), report.calmDays >= report.days.length / 2 ? '지금처럼 돌봄을 이어가 볼까요?' : '날씨가 추워졌기 때문일까요?')), th(TouchArt, { name: 'analysis-sleep', asset, label: '눈을 감고 쉬는 새록필로우' })),
      monthly ? th('div', { className: 'touch-month-stats' },
        th('article', { className: 'touch-stability touch-glass' }, th('h3', null, '이번달 안정호흡 비율'), th('div', { className: 'touch-stability-ring', role: 'img', 'aria-label': '안정호흡 비율 ' + report.stability + '퍼센트' }, th('svg', { width: 158, height: 158, viewBox: '0 0 158 158', 'aria-hidden': true }, th('circle', { cx: 79, cy: 79, r: 71, fill: 'none', stroke: '#dce8e2', strokeWidth: 15 }), th('circle', { cx: 79, cy: 79, r: 71, fill: 'none', stroke: '#8ce60f', strokeWidth: 15, strokeLinecap: 'round', strokeDasharray: `${446.1 * report.stability / 100} 446.1`, transform: 'rotate(-90 79 79)' })), th('strong', null, report.stability + '%')), th('p', { className: 'touch-comparison' }, '지난달보다 ', th('em', null, difference(report.stability - previous.stability, '%p')))),
        th('article', { className: 'touch-discomfort-stat touch-glass' }, th('h3', null, '불편 신호 횟수'), th('strong', null, report.discomfort + '회'), th('img', { className: 'touch-orange-orb', src: asset('touch/analysis-orange-orb.svg'), width: 154, height: 192, alt: '' }), th('p', { className: 'touch-comparison' }, '지난달보다 ', th('em', null, difference(report.discomfort - previous.discomfort, '회')))))
      : th('article', { className: 'touch-current-pattern touch-glass' }, th('div', { className: 'touch-card-title-row' }, th('h3', null, th('img', { src: asset('touch/analysis-pulse.svg'), width: 24, height: 24, alt: '' }), '현재 호흡 패턴'), th('span', { className: 'touch-analysis-badge' }, '안정호흡')), th(TouchBreathWave)),
      th('article', { className: 'touch-frequent-pattern' }, th(BreathBackground, { asset }), th('div', { className: 'touch-card-title-row' }, th('h3', null, '가장 많이 보인 호흡패턴'), th('span', { className: 'touch-analysis-badge' }, report.calmDays >= report.days.length / 2 ? '쉼 호흡' : '불안정호흡')), th('p', null, (monthly ? '이번 달은 ' : '이번주에는 ') + (report.calmDays >= report.days.length / 2 ? '안정호흡패턴을 많이 보였어요' : '불안정호흡패턴을 많이 보였어요')), th('div', { className: 'touch-frequent-days' }, th(React.Fragment, null, report.days.length + '일 중 ', th('strong', null, (report.calmDays >= report.days.length / 2 ? report.calmDays : report.days.length - report.calmDays) + '일')))),
      monthly ? th(TouchDailyBreathGraph, { days: report.days }) : null,
      th('h2', { className: 'touch-section-title' }, th('em', null, keeperName(draft)), '님의 수면 및 휴식 패턴'),
      th(TouchDemoSleepChart, { report, monthly }),
      monthly ? th(React.Fragment, null, th('h2', { className: 'touch-section-title' }, yearReport.year + '년 연간분석'), th('article', { className: 'touch-yearly-card' }, th('h3', null, '1년 중 ', th('em', null, yearReport.calmPercent + '%'), '의 날을 안정권에서 쉬었어요'), th('p', { className: 'touch-year-legend' }, th('span', null, '● 안정권'), th('span', null, '● 불안정권')), th(TouchYearGraph, { report: yearReport })))
      : th('div', { className: 'touch-sleep-totals' }, ...[['평균 수면 시간', touchMinutesLabel(report.sleep), '지난주보다 ' + difference(report.sleep - previous.sleep, '분')], ['평균 휴식 시간', touchMinutesLabel(report.rest), '지난주보다 ' + difference(report.rest - previous.rest, '분')]].map(([label, value, comparison]) => th('article', { className: 'touch-sleep-total touch-glass', key: label }, th('h3', null, label), th('strong', null, value), th('p', { className: 'touch-comparison' }, comparison))))));
}

const OLDER_JOURNALS = [
  { title: '두번째 새순', date: '10월 21일', note: '잎 사이에 있던 연둣빛 끝이 아침에 보니 조금 벌어져 있었다. 잎에 앉은 먼지를 닦고 창문을 잠깐 열어뒀다.', events: [['10.21', '두번째 새순 발견', true], ['10.18', '잎 닦기'], ['10.14', '흙이 말라 물 주기']] },
  { title: '첫번째 새순', date: '8월 1일', note: '물 주려고 화분을 들었다가 줄기 옆에서 작은 잎을 발견했다. 처음 보는 새순이라 오전 햇빛이 드는 자리에서 한참 들여다봤다.', events: [['08.01', '첫번째 새순 발견', true], ['07.30', '화분 위치 조정'], ['07.27', '분갈이']] },
];

export function TouchJournal({ detail, draft, asset, navigate, Character }) {
  const [expanded, setExpanded] = React.useState(null);
  return th('section', { className: 'touch-page touch-journal' + (detail ? ' is-detail' : ''), 'data-node-id': detail ? '884:15831' : '884:15810' },
    detail ? th('article', { className: 'touch-journal-detail', style: { backgroundImage: `url('${asset('touch/journal-detail-background.svg')}')` } },
      th('div', { className: 'touch-journal-detail-header' }, th('h1', null, '세번째 새순'), th('button', { type: 'button', onClick: () => navigate('/touch/journal/3/share') }, '공유하기')),
      th('p', { className: 'touch-journal-range' }, '10월 21일 ~ 11월 6일'), th('p', { className: 'touch-journal-caption' }, '새록스톤이 찍은 사진이에요'), th('img', { className: 'touch-growth-photo', src: asset('touch/growth-photo.png'), width: 325, height: 333, alt: plantName(draft) + '의 세번째 새순 사진' }),
      th('div', { className: 'touch-journal-stats' }, ...[['교감', '18회'], ['물 주기', '3회'], ['창문 열기', '5회']].map(([label, value]) => th('div', { key: label }, th('span', null, label), th('strong', null, value)))),
      th('ol', { className: 'touch-timeline' }, ...[['11.06', '세번째 새순 발견', true], ['11.03', '창문 열기'], ['10.30', '물 주기'], ['10.28', '새록필로우와 수면', true], ['10.25', '물 주기'], ['10.21', '새순 #2 발견', true]].map(([date, text, accent]) => th('li', { key: date }, th('time', null, date), th('span', { 'aria-hidden': true }), th('p', { className: accent ? 'is-highlighted' : '' }, text)))),
      th('button', { className: 'touch-journal-collapse', type: 'button', onClick: () => navigate('/touch/journal') }, '접기 ∧'))
    : th('article', { className: 'touch-journal-summary', style: { backgroundImage: `url('${asset('touch/journal-summary-background.svg')}')` } }, th('h1', null, '세번째 새순을 발견하셨군요!'), Character ? th('div', { className: 'touch-journal-character' }, th(Character)) : th(TouchArt, { name: 'journal-character', asset, label: '새순이 돋은 새록 캐릭터' }), th('p', { className: 'touch-journal-summary-date' }, '10월 21일 ~ 11월 6일'), th('p', { className: 'touch-journal-caption' }, '새록스톤이 찍은 사진을 열어볼까요?'), th('button', { type: 'button', className: 'touch-open-journal', onClick: () => navigate('/touch/journal/3') }, '기록 열어보기')),
    ...OLDER_JOURNALS.map(({ title, date, note, events }, index) => th('article', { className: 'touch-older-journal', key: title }, th('button', { type: 'button', 'aria-expanded': expanded === index, onClick: () => setExpanded(value => value === index ? null : index) }, th('strong', null, title), th('span', null, date), th('img', { src: asset('around-chevron.svg'), width: 30, height: 28, alt: '', className: expanded === index ? 'touch-journal-chevron is-open' : 'touch-journal-chevron' })), expanded === index ? th('div', { className: 'touch-older-journal-content' },
      th('p', null, note),
      th('ol', { className: 'touch-timeline' }, ...events.map(([day, activity, accent]) =>
        th('li', { key: day }, th('time', null, day), th('span', { 'aria-hidden': true }), th('p', { className: accent ? 'is-highlighted' : '' }, activity))))) : null)));
}

const MAX_ARCHIVE_MONTH = '2026-12';

function TouchYearSelect({ year, onChange, label = '연도', maxYear = 2100 }) {
  const first = Math.min(2000, year), last = Math.max(maxYear, year);
  const [open, setOpen] = React.useState(false);
  const field = React.useRef(null), trigger = React.useRef(null), list = React.useRef(null);
  const id = React.useId();
  React.useLayoutEffect(() => {
    if (!open) return;
    const selected = list.current?.querySelector('[aria-selected="true"]');
    if (!selected) return;
    selected.focus({ preventScroll: true });
    list.current.scrollTop = selected.offsetTop - (list.current.clientHeight - selected.offsetHeight) / 2;
  }, [open, year]);
  React.useEffect(() => {
    if (!open) return;
    const closeOutside = event => { if (!field.current?.contains(event.target)) setOpen(false); };
    document.addEventListener('pointerdown', closeOutside);
    return () => document.removeEventListener('pointerdown', closeOutside);
  }, [open]);

  const close = () => { setOpen(false); trigger.current?.focus({ preventScroll: true }); };
  const onKeyDown = event => {
    if (!open) {
      if (event.key === 'ArrowDown' || event.key === 'ArrowUp') { event.preventDefault(); setOpen(true); }
      return;
    }
    if (event.key === 'Escape') { event.preventDefault(); event.stopPropagation(); close(); return; }
    const active = Number(event.target.dataset.year ?? year);
    const next = { ArrowUp: active + 1, ArrowDown: active - 1, Home: last, End: first }[event.key];
    if (next === undefined) return;
    event.preventDefault();
    const value = Math.max(first, Math.min(last, next));
    const option = list.current?.querySelector(`[data-year="${value}"]`);
    if (option) { option.focus({ preventScroll: true }); option.scrollIntoView({ block: 'nearest' }); }
  };

  return th('div', {
    className: 'touch-year-dropdown', ref: field, onKeyDown,
    onBlur: event => { if (!event.currentTarget.contains(event.relatedTarget)) setOpen(false); },
  },
    th('button', { className: 'touch-date-select', type: 'button', ref: trigger, 'aria-label': label + ' ' + year + '년', 'aria-haspopup': 'listbox', 'aria-expanded': open, 'aria-controls': open ? id : undefined, onClick: () => setOpen(value => !value) }, year + '년'),
    open ? th('div', { className: 'touch-year-options', id, ref: list, role: 'listbox', 'aria-label': label },
      ...Array.from({ length: last - first + 1 }, (_, index) => {
        const value = last - index;
        return th('button', {
          type: 'button', key: value, role: 'option', 'data-year': value, 'aria-selected': year === value,
          tabIndex: -1, onClick: () => { onChange(value); close(); },
        }, value + '년');
      })) : null);
}

function TouchMonthGrid({ month, selected, entries, onSelect, onMonthChange }) {
  const [year, monthNumber] = month.split('-').map(Number);
  return th('div', { className: 'touch-month-calendar touch-glass' },
    th('div', { className: 'touch-calendar-month' },
      th(TouchArrow, { direction: 'left', onClick: () => onMonthChange(moveTouchMonth(month, -1)), label: '달력 이전 달' }),
      th('div', { className: 'touch-calendar-date-selects' },
        th(TouchYearSelect, { year, label: '연도', maxYear: Number(MAX_ARCHIVE_MONTH.slice(0, 4)), onChange: value => onMonthChange(value + month.slice(4)) }),
        th('span', { className: 'touch-month-select' },
          th('select', { className: 'touch-date-select', 'aria-label': '월', value: monthNumber, onChange: event => onMonthChange(month.slice(0, 5) + event.target.value.padStart(2, '0')) },
            ...Array.from({ length: 12 }, (_, index) => th('option', { key: index, value: index + 1 }, (index + 1) + '월'))))),
      th(TouchArrow, { onClick: () => onMonthChange(moveTouchMonth(month, 1)), label: '달력 다음 달', disabled: month >= MAX_ARCHIVE_MONTH })),
    th('div', { className: 'touch-calendar-grid' }, ...['일', '월', '화', '수', '목', '금', '토'].map(day => th('span', { className: 'touch-calendar-weekday', key: day }, day)), ...touchCalendarDays(month).map((date, index) => {
      if (!date) return th('span', { key: 'blank-' + index, 'aria-hidden': true });
      const day = Number(date.slice(-2)), saved = Boolean(entries[date] && Object.keys(entries[date]).length), sample = touchDemoEntry(date), visible = touchVisibleEntry(entries, date);
      return th('button', { type: 'button', key: date, 'aria-label': `${touchMonthLabel(month)} ${day}일${saved ? ', 저장된 기록 있음' : sample ? ', 기록 있음' : ''}`, 'aria-pressed': date === selected, className: (saved || sample ? visible.condition === '불안정해요' ? 'has-sample' : 'has-entry' : '') + (date === selected ? ' is-selected' : ''), onClick: () => onSelect(date) }, day);
    })));
}

export function TouchCalendar({ draft, state, dispatch, asset, showToast }) {
  const date = state.date, entry = touchVisibleEntry(state.entries, date);
  const note = state.drafts[date] ?? entry.note ?? '';
  const [condition, setCondition] = React.useState(entry.condition || '양호해요');
  const archiveMonth = date.slice(0, 7) > MAX_ARCHIVE_MONTH ? MAX_ARCHIVE_MONTH : date.slice(0, 7);
  const [month, setMonth] = React.useState(archiveMonth), [selected, setSelected] = React.useState(null);
  React.useEffect(() => { setCondition(entry.condition || '양호해요'); }, [date, entry.condition]);
  React.useEffect(() => { setMonth(archiveMonth); }, [archiveMonth]);
  const days = Math.round((new Date(date + 'T12:00:00Z') - new Date(INITIAL_TOUCH.date + 'T12:00:00Z')) / 86400000) + 221;
  const selectedEntry = selected ? touchVisibleEntry(state.entries, selected) : null;
  return th('section', { className: 'touch-page touch-calendar-page', 'data-node-id': '884:16357' },
    th('h1', { className: 'touch-section-title' }, '오늘의 기록'),
    th('div', { className: 'touch-day-hero' }, th('span', { className: 'touch-day-badge' }, 'D+' + Math.max(0, days)), th('div', { className: 'touch-day-navigation' }, th(TouchArrow, { direction: 'left', label: '이전 날짜', onClick: () => dispatch({ type: 'date', value: moveTouchDay(date, -1) }) }), th('p', null, touchMonthLabel(date.slice(0, 7)) + ' ' + Number(date.slice(-2)) + '일'), th(TouchArrow, { label: '다음 날짜', disabled: date >= MAX_ARCHIVE_MONTH + '-31', onClick: () => dispatch({ type: 'date', value: moveTouchDay(date, 1) }) })),
      th('div', { className: 'touch-day-speech' }, th('p', null, '새록스톤의 질문'), th('h2', null, '오늘은 ', plantName(draft), '의', th('br'), '잎 무늬는 어땠나요?')), th(TouchArt, { name: 'calendar-plant', asset, label: '돋보기로 살펴보는 식물' })),
    th('form', { className: 'touch-day-memo touch-glass', onSubmit: event => { event.preventDefault(); dispatch({ type: 'note', date, value: note }); showToast('일지를 저장했어요.'); } }, th('label', { htmlFor: 'touch-day-note', className: 'touch-section-title' }, keeperName(draft), '님의 일지'), th('textarea', { id: 'touch-day-note', maxLength: 500, placeholder: '잎의 변화를 관찰해보았나요?', value: note, onChange: event => dispatch({ type: 'draft-note', date, value: event.target.value }), rows: 3 }), th('p', { className: 'touch-cache-caption' }, '입력 내용은 이 탭에 임시 보관돼요'), th('button', { type: 'submit', className: 'touch-save-record', disabled: note.trim() === String(entry.note || '').trim() }, '저장하기')),
    th('section', { className: 'touch-condition-card touch-glass' }, th('h2', { className: 'touch-section-title' }, plantName(draft), '의 컨디션'), th(TouchConditionControl, { value: condition, onChange: setCondition }), th('button', { type: 'button', className: 'touch-save-record', disabled: condition === entry.condition, onClick: () => { dispatch({ type: 'condition', date, value: condition }); showToast('컨디션을 저장했어요.'); } }, '저장하기')),
    th('h2', { className: 'touch-section-title touch-archive-title' }, '월간 일지 아카이브'),
    th(TouchMonthGrid, { month, entries: state.entries, selected, onSelect: setSelected, onMonthChange: value => { setMonth(value); setSelected(null); } }),
    th('section', { className: 'touch-selected-day touch-glass', 'aria-live': 'polite' }, th('h3', null, selected ? touchMonthLabel(selected.slice(0, 7)) + ' ' + Number(selected.slice(-2)) + '일' : '날짜를 선택해 주세요'), selectedEntry?.note ? th('p', null, selectedEntry.note) : th('p', null, selected ? '저장된 일지가 없어요.' : '기록이 있는 날짜를 눌러 확인해 보세요'), selectedEntry?.condition ? th('p', null, '컨디션 · ' + selectedEntry.condition) : null, selected ? th('button', { type: 'button', className: 'touch-save-record', onClick: () => { dispatch({ type: 'date', value: selected }); document.querySelector('.app-scroll')?.scrollTo({ top: 0, behavior: 'smooth' }); } }, '이 날짜 기록하기') : null));
}

function TouchDialog({ children, title, onClose, viewportHeight, className = '', node }) {
  const ref = React.useRef(null);
  React.useEffect(() => { const previous = document.activeElement; ref.current?.querySelector('button,select,input')?.focus(); return () => { if (previous?.isConnected) previous.focus(); }; }, []);
  const trap = event => {
    if (event.key === 'Escape') { event.preventDefault(); onClose(); }
    if (event.key !== 'Tab') return;
    const buttons = [...ref.current.querySelectorAll('button:not(:disabled),a[href],select:not(:disabled),input:not(:disabled),textarea:not(:disabled),[tabindex="0"]')];
    const first = buttons[0], last = buttons[buttons.length - 1];
    if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last?.focus(); }
    else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first?.focus(); }
  };
  return th('div', { className: 'touch-dialog-overlay' + (className === 'touch-share-dialog' ? ' is-share' : ''), style: { height: viewportHeight }, onClick: onClose }, th('section', { className: 'touch-period-dialog ' + className, ref, role: 'dialog', 'aria-modal': true, 'aria-label': title, 'data-node-id': node, onClick: event => event.stopPropagation(), onKeyDown: trap }, th('div', { className: 'touch-sheet-handle', 'aria-hidden': true }), children));
}

export function TouchPeriodDialog({ monthly, state, dispatch, navigate, viewportHeight }) {
  const [selected, setSelected] = React.useState(monthly ? state.month : state.week);
  const [shown, setShown] = React.useState((monthly ? state.month : state.week).slice(0, 7));
  const year = Number(shown.slice(0, 4)), close = () => navigate(monthly ? '/touch/monthly' : '/touch/weekly');
  const changeYear = value => { setShown(value + shown.slice(4)); setSelected(value + selected.slice(4)); };
  const moveShown = amount => { const next = moveTouchMonth(shown, amount); setShown(next); if (monthly) setSelected(next.slice(0, 4) + selected.slice(4)); };
  return th(TouchDialog, { viewportHeight, title: monthly ? '연도·월 선택' : '주 선택', node: monthly ? '884:15779' : '997:5249', onClose: close },
    monthly ? th(React.Fragment, null, th('h2', null, '연도·월 선택'), th('p', { className: 'touch-picker-subtitle' }, touchMonthLabel(selected))) : null,
    th('div', { className: 'touch-picker-heading' }, th(TouchArrow, { direction: 'left', label: monthly ? '이전 연도' : '이전 월', onClick: () => moveShown(monthly ? -12 : -1) }), monthly ? th(TouchYearSelect, { year, onChange: changeYear }) : th('h3', null, touchMonthLabel(shown)), th(TouchArrow, { label: monthly ? '다음 연도' : '다음 월', onClick: () => moveShown(monthly ? 12 : 1) })),
    !monthly ? th('p', { className: 'touch-picker-selection' }, '선택한 주: ', touchWeekLabel(selected)) : null,
    th('div', { className: monthly ? 'touch-month-options' : 'touch-week-options', role: 'group', 'aria-label': monthly ? '월' : '주' }, ...(monthly ? Array.from({ length: 12 }, (_, i) => `${year}-${String(i + 1).padStart(2, '0')}`) : touchWeeksInMonth(shown)).map((value, index) => th('button', { key: value, type: 'button', 'aria-pressed': value === selected, className: value === selected ? 'is-selected' : '', onClick: () => setSelected(value) }, monthly ? Number(value.slice(5)) + '월' : touchWeekLabel(value), !monthly ? th('span', null, (index + 1) + '주차') : null))),
    th('div', { className: 'touch-picker-actions' }, th('button', { type: 'button', onClick: close }, '취소'), th('button', { type: 'button', onClick: () => { dispatch({ type: monthly ? 'month' : 'week', value: selected }); close(); } }, '적용하기')));
}

export function TouchShareDialog({ asset, draft, navigate, viewportHeight, showToast }) {
  const close = () => navigate('/touch/journal/3');
  const text = `${plantName(draft)}의 세번째 새순 · 10월 21일 ~ 11월 6일 · 새록`;
  const share = async () => {
    try {
      if (navigator.share) { await navigator.share({ title: '새록 · 세번째 새순', text }); return; }
      if (navigator.clipboard?.writeText) { await navigator.clipboard.writeText(text); showToast('공유 문구를 복사했어요.'); close(); }
      else showToast('사진 저장을 이용해 주세요.');
    } catch (error) { if (error.name !== 'AbortError') showToast('공유할 수 없어요. 사진 저장을 이용해 주세요.'); }
  };
  const photo = asset('touch/growth-photo.png');
  return th(TouchDialog, { title: '새순 기록 공유하기', onClose: close, viewportHeight, className: 'touch-share-dialog', node: '884:15852' },
    th('div', { className: 'touch-share-card', 'data-node-id': '884:15853' },
      th('img', { className: 'touch-share-preview', src: photo, width: 362, height: 220, alt: '공유할 세번째 새순 사진' }),
      th('div', { className: 'touch-share-details' },
        th('h2', null, '새순 기록 공유하기'),
        th('span', { className: 'touch-share-date' }, '11월 6일'),
        th('strong', null, '세번째 새순이 돋았어요'),
        th('p', null, plantName(draft), '와 함께한 지 221일째'))),
    th('div', { className: 'touch-share-actions', 'data-node-id': '884:15854' },
      th('a', { href: photo, download: 'saerock-third-leaf.png', 'data-node-id': '884:15855' }, '이미지 저장'),
      th('button', { type: 'button', onClick: share, 'data-node-id': '884:15856' }, '공유하기')));
}
