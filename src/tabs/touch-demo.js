import { validTouchDate, moveTouchDay, touchCalendarDays } from './touch-flow.js';

// Fixed fixtures: never depend on the visitor, clock, storage, or Math.random().
const DEMO_DAYS = [1, 3, 4, 5, 8, 9, 10, 11, 12, 14, 15, 18, 21, 24, 28];
const DEMO_NOTES = [
  '아침에 보니 새 잎이 어제보다 조금 더 펴져 있었다. 빛에 비춰보니 색이 제법 선명하다.',
  '손으로 만져보니 겉흙이 말랐다. 물을 주고 받침에 고인 물은 바로 비워뒀다.',
  '점심 먹고 창문을 잠깐 열었다. 창가 쪽 잎이 빛을 따라 조금 기울어 있다.',
  '잎 뒤에 먼지가 보여 부드러운 천으로 닦았다. 어제 본 새순이 조금 더 커 보인다.',
  '저녁에 보니 잎 끝이 살짝 처져 있었다. 속흙은 아직 촉촉해서 물은 내일 다시 보고 주기로 했다.',
];
function seed(text) { let value = 2166136261; for (const char of text) value = Math.imul(value ^ char.charCodeAt(0), 16777619); return value >>> 0; }
export function touchDemoEntry(date) {
  if (!validTouchDate(date) || !DEMO_DAYS.includes(Number(date.slice(-2)))) return null;
  const value = seed(date);
  return { note: DEMO_NOTES[value % DEMO_NOTES.length], condition: ['양호해요', '아주 좋아요', '양호해요', '불안정해요'][value % 4] };
}
export function touchVisibleEntry(entries, date) {
  return { ...(touchDemoEntry(date) || {}), ...(entries[date] || {}) };
}
const OCTOBER_STABILITY = [82, 87, 91, 94, 90, 78, 68, 56, 64, 73, 80, 87, 93, 91, 88, 75, 66, 61, 71, 82, 87, 94, 97, 92, 84, 71, 60, 68, 73, 85, 91];

function touchDemoDay(date) {
  const value = seed(date), month = date.slice(0, 7), profile = seed('profile:' + month);
  const clamp = (value, low, high) => Math.max(low, Math.min(high, value));
  let sleep = 350 + profile % 140 + value % 101 - 50;
  let rest = 55 + (profile >>> 5) % 100 + (value >>> 6) % 51 - 25;
  let stability = clamp(55 + (profile >>> 12) % 39 + (value >>> 12) % 23 - 11, 35, 98);
  let discomfort = stability < 70 ? 1 + (value >>> 18) % 3 : (value >>> 18) % 2;
  if (month === '2026-10') {
    stability = OCTOBER_STABILITY[Number(date.slice(-2)) - 1];
    discomfort = stability < 75 ? 1 : 0;
  }
  if (date >= '2026-11-16' && date <= '2026-11-22') {
    const index = Number(date.slice(-2)) - 16;
    sleep = [421, 455, 398, 472, 430, 444, 432][index];
    rest = [120, 135, 95, 150, 105, 145, 125][index];
    stability = [65, 85, 72, 80, 69, 87, 71][index];
  }
  return { date, sleep, rest, stability, discomfort };
}
export function touchDemoReport(period, monthly) {
  const dates = monthly ? touchCalendarDays(period).filter(Boolean) : Array.from({ length: 7 }, (_, i) => moveTouchDay(period, i));
  const days = dates.map(touchDemoDay);
  const average = key => Math.round(days.reduce((sum, day) => sum + day[key], 0) / days.length);
  return { days, stability: average('stability'), discomfort: days.reduce((sum, day) => sum + day.discomfort, 0), calmDays: days.filter(day => day.stability >= 75).length, sleep: average('sleep'), rest: average('rest') };
}
export function touchDemoYear(year) {
  const months = Array.from({ length: 12 }, (_, i) => touchDemoReport(`${year}-${String(i + 1).padStart(2, '0')}`, true));
  const days = months.flatMap(month => month.days);
  return { year, months, calmDays: days.filter(day => day.stability >= 75).length, totalDays: days.length, calmPercent: Math.round(days.filter(day => day.stability >= 75).length / days.length * 100) };
}
export function touchMinutesLabel(minutes) { return Math.floor(minutes / 60) + 'h ' + String(minutes % 60).padStart(2, '0') + 'm'; }
