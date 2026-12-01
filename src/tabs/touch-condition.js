import React from '../../vendor/react.mjs';
import { TOUCH_CONDITIONS } from './touch-flow.js';

const tc = React.createElement;
export function touchConditionSlide(index, distance, stepWidth = 108) {
  if (Math.abs(distance) < 28) return index;
  return Math.max(0, Math.min(2, index + (distance < 0 ? 1 : -1) * Math.max(1, Math.round(Math.abs(distance) / stepWidth))));
}
export function TouchConditionControl({ value, onChange }) {
  const index = Math.max(0, TOUCH_CONDITIONS.indexOf(value));
  const [drag, setDrag] = React.useState(0);
  const gesture = React.useRef(null);
  const select = next => { setDrag(0); onChange(TOUCH_CONDITIONS[Math.max(0, Math.min(2, next))]); };
  const start = event => {
    if (event.isPrimary === false || event.button !== 0) return;
    const width = event.currentTarget.getBoundingClientRect().width;
    const option = event.target.closest?.('button')?.dataset.conditionIndex;
    gesture.current = { x: event.clientX, y: event.clientY, scale: width / 324, distance: 0, horizontal: false, option };
    event.currentTarget.setPointerCapture?.(event.pointerId);
  };
  const move = event => {
    const current = gesture.current; if (!current) return;
    const x = event.clientX - current.x, y = event.clientY - current.y;
    if (!current.horizontal && Math.abs(y) > Math.max(8, Math.abs(x))) { gesture.current = null; setDrag(0); return; }
    if (Math.abs(x) > 6 && Math.abs(x) > Math.abs(y)) current.horizontal = true;
    if (!current.horizontal) return;
    const distance = Math.max(-108, Math.min(108, x / current.scale));
    current.distance = distance;
    setDrag((index === 0 && distance > 0 || index === 2 && distance < 0) ? distance * .2 : distance);
  };
  const finish = event => {
    const current = gesture.current; gesture.current = null;
    if (current?.horizontal) { event.preventDefault(); select(touchConditionSlide(index, current.distance)); }
    else { setDrag(0); if (current?.option !== undefined) select(Number(current.option)); }
  };
  const cancel = () => { gesture.current = null; setDrag(0); };
  const keyboard = event => {
    if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) return;
    event.preventDefault();
    select(event.key === 'Home' ? 0 : event.key === 'End' ? 2 : index + (event.key === 'ArrowRight' ? 1 : -1));
  };
  const interaction = { onPointerDown: start, onPointerMove: move, onPointerUp: finish, onPointerCancel: cancel, onLostPointerCapture: cancel, onKeyDown: keyboard };
  return tc('div', { className: 'touch-condition-control' + (drag ? ' is-dragging' : '') },
    tc('div', { className: 'touch-condition-options', role: 'group', 'aria-label': '식물 컨디션, 좌우로 밀어 선택', ...interaction },
      tc('div', { className: 'touch-condition-track', style: { transform: `translateX(${108 - index * 108 + drag}px)` } }, ...TOUCH_CONDITIONS.map((condition, option) => tc('button', { key: condition, type: 'button', 'data-condition-index': option, 'aria-pressed': option === index, onClick: event => { if (event.defaultPrevented) return; select(option); } }, condition)))),
    tc('span', { className: 'touch-condition-pointer', 'aria-hidden': true }),
    tc('div', { className: 'touch-condition-wheel-clip', role: 'slider', tabIndex: 0, 'aria-label': '식물 컨디션 노브', 'aria-valuemin': 1, 'aria-valuemax': 3, 'aria-valuenow': index + 1, 'aria-valuetext': value, ...interaction },
      tc('svg', { className: 'touch-condition-wheel', width: 240, height: 240, viewBox: '0 0 240 240', 'aria-hidden': true, style: { transform: `rotate(${-(index - 1) * 120 + drag / 108 * 120}deg)` } },
        tc('defs', null,
          tc('linearGradient', { id: 'condition-base', x1: 0, y1: 0, x2: 1, y2: 1 }, tc('stop', { stopColor: '#e8ffd9' }), tc('stop', { offset: 1, stopColor: '#c5ead8' })),
          ...[['calm', '#a7eec7', .5, 0], ['great', '#d4fa7a', 1, 1], ['uneasy', '#ffd296', 0, 1]].map(([id, color, x, y]) => tc('radialGradient', { id: 'condition-' + id, key: id, cx: x, cy: y, r: .8 }, tc('stop', { stopColor: color }), tc('stop', { offset: 1, stopColor: color, stopOpacity: 0 })))),
        ...['base', 'calm', 'great', 'uneasy'].map(fill => tc('path', { key: fill, d: 'M102.68 14 Q120 -16 137.32 14 L220.22 157.59 Q237.54 187.59 202.9 187.59 L37.1 187.59 Q2.46 187.59 19.78 157.59 Z', fill: `url(#condition-${fill})` })),
        tc('path', { d: 'M102.68 14 Q120 -16 137.32 14 L220.22 157.59 Q237.54 187.59 202.9 187.59 L37.1 187.59 Q2.46 187.59 19.78 157.59 Z', fill: 'none', stroke: '#ffffffb3', strokeWidth: 2 }),
        ...[[120, 27, '#479e77'], [201, 167, '#83a92f'], [39, 167, '#b8823d']].map(([cx, cy, fill], tip) => tc('circle', { key: tip, cx, cy, r: 5, fill, stroke: '#fff', strokeWidth: 3 })),
        tc('circle', { cx: 120, cy: 120, r: 18, fill: '#ffffff40', stroke: '#ffffff90', strokeWidth: 1 }), tc('circle', { cx: 120, cy: 120, r: 3, fill: '#ffffffa0' }))),
    tc('span', { className: 'touch-condition-accessible', 'aria-live': 'polite' }, '선택한 컨디션 · ' + value));
}
