const touchIso = date => date.toISOString().slice(0, 10);
const touchDate = iso => new Date(iso + 'T12:00:00Z');
export const INITIAL_TOUCH = { week: '2026-11-16', month: '2026-10', date: '2026-11-26', entries: {}, drafts: {} };
export const TOUCH_CONDITIONS = ['불안정해요', '양호해요', '아주 좋아요'];
export function validTouchDate(value) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(String(value))) return false;
  const date = touchDate(value);
  return !Number.isNaN(date.valueOf()) && touchIso(date) === value;
}
export function moveTouchDay(iso, amount) {
  const date = touchDate(validTouchDate(iso) ? iso : INITIAL_TOUCH.date);
  date.setUTCDate(date.getUTCDate() + amount);
  return touchIso(date);
}
export function moveTouchMonth(month, amount) {
  const safe = validTouchDate(month + '-01') ? month : INITIAL_TOUCH.month;
  const date = touchDate(safe + '-01'); date.setUTCMonth(date.getUTCMonth() + amount);
  return touchIso(date).slice(0, 7);
}
export function touchWeekLabel(iso) {
  const end = moveTouchDay(iso, 6), startDate = touchDate(iso), endDate = touchDate(end);
  return `${startDate.getUTCMonth() + 1}월 ${startDate.getUTCDate()}일 ~ ${endDate.getUTCMonth() + 1}월 ${endDate.getUTCDate()}일`;
}
export function touchMonthLabel(month) { const [year, value] = month.split('-').map(Number); return `${year}년 ${value}월`; }
export function touchCalendarDays(month) {
  const start = touchDate(month + '-01'); if (Number.isNaN(start.valueOf())) return [];
  const count = new Date(Date.UTC(start.getUTCFullYear(), start.getUTCMonth() + 1, 0)).getUTCDate();
  return [...Array(start.getUTCDay()).fill(null), ...Array.from({ length: count }, (_, i) => `${month}-${String(i + 1).padStart(2, '0')}`)];
}
export function touchWeeksInMonth(month) {
  const days = touchCalendarDays(month).filter(Boolean);
  return days.filter(iso => touchDate(iso).getUTCDay() === 1 && moveTouchDay(iso, 6).startsWith(month));
}
export function restoreTouchState(raw) {
  const state = { ...INITIAL_TOUCH, entries: {}, drafts: {} };
  if (!raw || typeof raw !== 'object') return state;
  if (validTouchDate(raw.week) && touchDate(raw.week).getUTCDay() === 1) state.week = raw.week;
  if (validTouchDate(raw.month + '-01')) state.month = raw.month;
  if (validTouchDate(raw.date)) state.date = raw.date;
  if (raw.entries && typeof raw.entries === 'object') for (const [date, entry] of Object.entries(raw.entries)) {
    if (!validTouchDate(date) || !entry || typeof entry !== 'object') continue;
    const clean = {};
    if (typeof entry.note === 'string') clean.note = entry.note.slice(0, 500);
    if (TOUCH_CONDITIONS.includes(entry.condition)) clean.condition = entry.condition;
    if (Object.keys(clean).length) state.entries[date] = clean;
  }
  if (raw.drafts && typeof raw.drafts === 'object') for (const [date, note] of Object.entries(raw.drafts)) {
    if (validTouchDate(date) && typeof note === 'string') state.drafts[date] = note.slice(0, 500);
  }
  return state;
}
export function touchReducer(state, action) {
  if (action.type === 'reset') return restoreTouchState(null);
  if (action.type === 'week' && validTouchDate(action.value) && touchDate(action.value).getUTCDay() === 1) return { ...state, week: action.value };
  if (action.type === 'month' && validTouchDate(action.value + '-01')) return { ...state, month: action.value };
  if (action.type === 'date' && validTouchDate(action.value)) return { ...state, date: action.value };
  if (action.type === 'draft-note' && validTouchDate(action.date) && typeof action.value === 'string') return { ...state, drafts: { ...state.drafts, [action.date]: action.value.slice(0, 500) } };
  if (action.type === 'note' && validTouchDate(action.date) && typeof action.value === 'string') {
    const drafts = { ...state.drafts }; delete drafts[action.date];
    return { ...state, drafts, entries: { ...state.entries, [action.date]: { ...state.entries[action.date], note: action.value.trim().slice(0, 500) } } };
  }
  if (action.type === 'condition' && validTouchDate(action.date) && TOUCH_CONDITIONS.includes(action.value)) return { ...state, entries: { ...state.entries, [action.date]: { ...state.entries[action.date], condition: action.value } } };
  return state;
}
