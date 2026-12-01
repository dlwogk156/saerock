import { validTouchDate, moveTouchDay, touchCalendarDays } from './touch-flow.js';

// Fixed fixtures: never depend on the visitor, clock, storage, or Math.random().
const DEMO_DAYS = [1, 3, 4, 5, 8, 9, 10, 11, 12, 14, 15, 18, 21, 24, 28];
const DEMO_NOTES = [
  '새 잎이 조금 더 펼쳐졌어요. 잎 표면이 매끈하고 색이 선명해요.',
  '흙 표면이 말라 물을 주었어요. 화분 받침의 고인 물도 비웠어요.',
  '창문을 열어 환기했어요. 잎이 빛을 향해 조금 기울었어요.',
  '잎 뒷면까지 살펴봤어요. 작은 새순이 어제보다 자랐어요.',
  '잎 끝이 조금 처져 보여요. 흙의 수분을 확인하고 지켜봤어요.',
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
function touchDemoDay(date) {
  const value = seed(date), month = date.slice(0, 7), profile = seed('profile:' + month);
  const clamp = (value, low, high) => Math.max(low, Math.min(high, value));
  let sleep = 350 + profile % 140 + value % 101 - 50;
  let rest = 55 + (profile >>> 5) % 100 + (value >>> 6) % 51 - 25;
  let stability = clamp(55 + (profile >>> 12) % 39 + (value >>> 12) % 23 - 11, 35, 98);
  let discomfort = stability < 70 ? 1 + (value >>> 18) % 3 : (value >>> 18) % 2;
  if (month === '2026-10') {
    const slot = Number(date.slice(-2)) * 11 % 31;
    stability = slot < 20 ? 88 : 66;
    discomfort = slot < 11 ? 1 : 0;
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
