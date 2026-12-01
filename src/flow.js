export const ROUTES = {
  start: { path: '/', node: '884:15345', height: 874 },
  signup: { path: '/sign-up', node: '884:15362', height: 874 },
  login: { path: '/login', node: '884:15386', height: 874 },
  profile: { path: '/profile', node: '884:15402', step: 1, next: 'plant', back: 'signup', height: 874 },
  plant: { path: '/plants-info', node: '884:15426', step: 2, next: 'duration', back: 'profile', height: 874 },
  duration: { path: '/plants-duration', node: '884:15452', step: 3, next: 'mastery', back: 'plant', height: 874 },
  mastery: { path: '/mastery', node: '884:15471', step: 4, next: 'problems', back: 'duration', height: 874 },
  problems: { path: '/plants-problem', node: '884:15486', step: 5, next: 'setup', back: 'mastery', height: 874 },
  setup: { path: '/device-onboard', node: '884:15508', after: 2500, next: 'searching', height: 874 },
  searching: { path: '/device-setup', node: '1020:7166', after: 4000, next: 'paired', height: 874 },
  paired: { path: '/device-setup/done', node: '1020:7176', after: 1200, next: 'scan', height: 874 },
  scan: { path: '/house-scan', node: '1020:7186', height: 874 },
  scanning: { path: '/house-scan/ongoing', node: '1020:7198', after: 3300, next: 'scanned', height: 874 },
  scanned: { path: '/house-scan/done', node: '1020:7207', after: 3000, next: 'done', height: 874 },
  done: { path: '/done', node: '884:15566', height: 874 },
  home: { path: '/home', node: '884:15576', height: 1041 },
  touch: { path: '/touch', node: '884:15729', height: 1166 },
  'touch-weekly': { path: '/touch/weekly', node: '881:23587', height: 1638 },
  'touch-monthly': { path: '/touch/monthly', node: '881:23617', height: 1845 },
  'touch-week-select': { path: '/touch/weekly/select', node: '997:5249', height: 1638 },
  'touch-month-select': { path: '/touch/monthly/select', node: '884:15779', height: 1845 },
  'touch-journal': { path: '/touch/journal', node: '884:15810', height: 874 },
  'touch-journal-detail': { path: '/touch/journal/3', node: '884:15831', height: 1481 },
  'touch-journal-share': { path: '/touch/journal/3/share', height: 1481 },
  'touch-calendar': { path: '/touch/calendar', node: '884:16357', height: 1890 },
  around: { path: '/around', node: '884:15857', height: 1836 },
  my: { path: '/my', node: '884:16081', height: 874 },
  'my-notifications': { path: '/my/notifications', node: '884:16094', height: 874 },
  'my-dnd': { path: '/my/notifications/quiet-hours', node: '884:16121', height: 874 },
  'my-account': { path: '/my/account', node: '884:16150', height: 874 },
  'my-profile': { path: '/my/profile', node: '884:16167', height: 874 },
  'my-plants': { path: '/my/plants', node: '884:16201', height: 874 },
  'my-device': { path: '/my/devices/stone', node: '884:16262', height: 874 },
  'my-pillow': { path: '/my/devices/pillow', height: 874 },
  'my-disconnect': { path: '/my/devices/stone/disconnect', node: '884:16345', height: 874 },
  'my-pillow-disconnect': { path: '/my/devices/pillow/disconnect', height: 874 },
  'my-password': { path: '/my/password', node: '884:16301', height: 874 },
  'my-withdraw': { path: '/my/withdraw', node: '884:16322', height: 874 },
  'my-logout': { path: '/my/logout', node: '1057:19812', height: 874 },
  'my-add-plant': { path: '/my/plants/add', node: '884:15655', height: 874 },
  'my-plant-edit': { path: '/my/plants/edit', height: 874 },
  'my-plant-delete': { path: '/my/plants/delete', height: 874 },
  'my-withdraw-confirm': { path: '/my/withdraw/confirm', height: 874 },
  'around-tool': { path: '/around/tools/add', node: '996:4846', height: 874 },
  'around-upload': { path: '/around/photo', node: '1002:6407', height: 874 },
  'around-check': { path: '/around/photo/check', node: '884:16048', height: 874 },
  'around-complete': { path: '/around/mission/done', node: '884:16064', height: 874 },
  'around-scan': { path: '/around/scan', height: 874 },
  'home-notifications': { path: '/home/notifications', node: '884:15637', height: 874 },
  'home-add-plant': { path: '/home/add-plant', node: '884:15655', height: 874 },
  'home-discomfort': { path: '/home/discomfort', node: '884:15677', height: 1041 },
  'home-newleaf': { path: '/home/newleaf', node: '884:15692', height: 1161 },
  'home-empty': { path: '/home/empty', node: '884:15709', height: 874 },
  'home-sound': { path: '/home/sound', node: '884:15591', height: 1223 },
  'home-sound-off': { path: '/home/sound/off', node: '884:15614', height: 1084 },
};
export const PLANTS = ['몬스테라', '필레아', '스투키', '고무나무', '스킨답서스'];
export const DURATIONS = ['이제 막 시작했어요', '1~3개월', '3~6개월', '6개월~1년', '1~3년', '3년 이상'];
export const LEVELS = [
  ['초보 식집사', '물 주는 때나 햇빛 조건이 아직 헷갈려요'],
  ['중급 식집사', '기본 관리는 익숙하지만 식물의 변화를 읽기는 어려워요'],
  ['프로 식집사', '여러 식물을 키우며 환경을 직접 맞춰 줄 수 있어요'],
];
export const PROBLEMS = ['잎이 노랗게 변해요', '잎 끝이 말라요', '줄기가 웃자라요', '과습이 걱정돼요', '벌레가 생겼어요', '새잎이 안 나요', '물 주기를 자주 잊어요', '잘 모르겠어요', '특별히 없어요'];
export function resolveRoute(hash) {
  const path = String(hash || '').replace(/^#/, '').split('?')[0].replace(/\/$/, '') || '/';
  return Object.keys(ROUTES).find(key => ROUTES[key].path === path) || 'start';
}
export function toggleProblem(current, value) {
  if (current.includes(value)) return current.filter(item => item !== value);
  if (value === '특별히 없어요') return [value];
  return [...current.filter(item => item !== '특별히 없어요'), value];
}
export function validateStep(route, draft) {
  if (route === 'profile') {
    if (!String(draft.name || '').trim()) return '이름을 입력해 주세요.';
    if (!['여성', '남성', '선택 안 함'].includes(draft.gender)) return '성별을 선택해 주세요.';
    const age = Number(draft.age);
    if (!Number.isInteger(age) || age < 1 || age > 120) return '나이를 확인해 주세요.';
  }
  if (route === 'plant') {
    if (!String(draft.plantName || '').trim()) return '식물 이름을 입력해 주세요.';
    if (!String(draft.plantType || '').trim()) return '식물 종류를 입력하거나 선택해 주세요.';
  }
  if (route === 'duration' && !DURATIONS.includes(draft.duration)) return '키운 기간을 선택해 주세요.';
  if (route === 'mastery' && !LEVELS.some(([name]) => name === draft.mastery)) return '식집사 단계를 선택해 주세요.';
  if (route === 'problems' && !draft.problems?.length) return '겪고 있는 문제를 선택해 주세요. 없다면 특별히 없어요를 선택할 수 있어요.';
  return '';
}
export function validateSignup({ email, password, confirmation, terms }) {
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(email).trim())) return '이메일 주소를 확인해 주세요.';
  if (password.length < 8 || !/[A-Za-z]/.test(password) || !/\d/.test(password)) return '비밀번호는 8자 이상, 영문과 숫자를 포함해 주세요.';
  if (password !== confirmation) return '비밀번호가 일치하지 않아요.';
  if (!terms[0] || !terms[1]) return '필수 약관 두 항목에 동의해 주세요.';
  return '';
}
export function serializableDraft(draft) {
  const keys = ['name', 'gender', 'age', 'plantName', 'plantType', 'duration', 'mastery', 'problems', 'scanSkipped', 'onboardingComplete', 'plants', 'notificationsRead', 'selectedPlantId'];
  return Object.fromEntries(keys.filter(key => Object.hasOwn(draft, key)).map(key => [key, draft[key]]));
}
export function scaleForWidth(width) { return Math.max(1, Number(width) || 402) / 402; }

export const INITIAL_SOUND = { enabled: true, volume: 60, playing: 0 };
export function soundReducer(state, action) {
  if (action.type === 'power') {
    if (state.enabled === action.enabled) return state;
    return { ...state, enabled: action.enabled, playing: action.enabled ? 0 : null };
  }
  if (!state.enabled) return state;
  if (action.type === 'volume') return { ...state, volume: Math.max(0, Math.min(100, Number(action.value) || 0)) };
  if (action.type === 'play' && Number.isInteger(action.index) && action.index >= 0 && action.index < 4)
    return { ...state, playing: state.playing === action.index ? null : action.index };
  return state;
}

// Keep the entry origin while switching report periods and their selection sheets.
export function touchAnalysisReturnTarget(from, current = 'touch') {
  if (String(from).startsWith('home')) return from;
  return ['touch-weekly', 'touch-monthly', 'touch-week-select', 'touch-month-select'].includes(from) ? current : 'touch';
}
