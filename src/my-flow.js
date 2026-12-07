export const INITIAL_MY = {
  notifications: { discomfort: true, journal: true, quest: false, limit: 3, dnd: true, start: 1380, end: 420 },
  avatar: null,
  devices: { stone: { connected: true }, pillow: { connected: true } },
};
export const MY_TITLES = { my: '', 'my-profile': '프로필 편집', 'my-notifications': '알림 · 방해 금지', 'my-dnd': '알림 · 방해 금지', 'my-account': '계정', 'my-password': '비밀번호 변경', 'my-withdraw': '회원 탈퇴', 'my-withdraw-confirm': '회원 탈퇴', 'my-plants': '내 식물', 'my-plant-edit': '내 식물', 'my-plant-delete': '내 식물', 'my-device': '새록스톤', 'my-disconnect': '새록스톤', 'my-pillow': '새록필로우', 'my-pillow-disconnect': '새록필로우', 'my-logout': '계정', 'my-add-plant': '' };
export const MY_OVERLAY_PARENTS = { 'my-dnd': 'my-notifications', 'my-logout': 'my-account', 'my-disconnect': 'my-device', 'my-pillow-disconnect': 'my-pillow', 'my-plant-edit': 'my-plants', 'my-plant-delete': 'my-plants', 'my-withdraw-confirm': 'my-withdraw', 'my-add-plant': 'my' };
export const MY_BACK_ROUTES = { 'my-profile': 'my', 'my-notifications': 'my', 'my-account': 'my', 'my-password': 'my-account', 'my-withdraw': 'my-account', 'my-plants': 'my', 'my-device': 'my-plants', 'my-pillow': 'my-plants' };

export function formatMyTime(minutes) {
  const value = ((Number(minutes) || 0) % 1440 + 1440) % 1440;
  const hour = Math.floor(value / 60), minute = value % 60;
  return (hour < 12 ? '오전 ' : '오후 ') + (hour % 12 || 12) + ':' + String(minute).padStart(2, '0');
}
export function validMyTime(value) { return Number.isInteger(value) && value >= 0 && value < 1440 && value % 30 === 0; }
export function isMyPhoto(value) { return typeof value === 'string' && value.length < 4300000 && /^data:image\/(png|jpeg|webp|gif|avif|heic|heif);base64,/i.test(value); }
export function restoreMyState(saved) {
  const source = saved && typeof saved === 'object' ? saved : {};
  const n = source.notifications || {};
  const notifications = { ...INITIAL_MY.notifications };
  for (const key of ['discomfort', 'journal', 'quest', 'dnd']) if (typeof n[key] === 'boolean') notifications[key] = n[key];
  if ([3, 5, null].includes(n.limit)) notifications.limit = n.limit;
  if (validMyTime(n.start) && validMyTime(n.end) && n.start !== n.end) { notifications.start = n.start; notifications.end = n.end; }
  return { notifications, avatar: isMyPhoto(source.avatar) ? source.avatar : null, devices: Object.fromEntries(['stone', 'pillow'].map(key => [key, { connected: source.devices?.[key]?.connected !== false }])) };
}
export function myReducer(state, action) {
  if (action.type === 'toggle-notification' && ['discomfort', 'journal', 'quest', 'dnd'].includes(action.key)) return { ...state, notifications: { ...state.notifications, [action.key]: !state.notifications[action.key] } };
  if (action.type === 'notification-limit' && [3, 5, null].includes(action.value)) return { ...state, notifications: { ...state.notifications, limit: action.value } };
  if (action.type === 'quiet-hours' && validMyTime(action.start) && validMyTime(action.end) && action.start !== action.end) return { ...state, notifications: { ...state.notifications, start: action.start, end: action.end } };
  if (action.type === 'avatar' && (action.photo === null || isMyPhoto(action.photo))) return { ...state, avatar: action.photo };
  if (action.type === 'device-connection' && ['stone', 'pillow'].includes(action.device) && typeof action.connected === 'boolean') return { ...state, devices: { ...state.devices, [action.device]: { connected: action.connected } } };
  if (action.type === 'reset') return restoreMyState(null);
  return state;
}
export function getMyPlants(draft = {}) {
  const source = Array.isArray(draft.plants) ? draft.plants : [{ id: 'plant-main', name: draft.plantName || '오래오래사라라', type: draft.plantType || '필레아 페페', location: '거실 창가', duration: draft.duration || '1~3년', days: 221, newleafs: 3 }];
  return source.filter(plant => plant && typeof plant.name === 'string').map((plant, index) => ({ id: plant.id || 'plant-' + index, name: plant.name, type: plant.type || '필레아 페페', location: plant.location || '거실 창가', duration: plant.duration || draft.duration || '1~3년', days: Number.isInteger(plant.days) ? plant.days : 221, newleafs: Number.isInteger(plant.newleafs) ? plant.newleafs : 3, photo: isMyPhoto(plant.photo) ? plant.photo : null }));
}
export function selectedMyPlant(draft = {}) {
  const plants = getMyPlants(draft);
  return plants.find(plant => plant.id === draft.selectedPlantId) || plants.find(plant => plant.name === draft.plantName) || plants[0] || null;
}
export function myPlantPatch(plants, selectedId) {
  const current = plants.find(plant => plant.id === selectedId) || plants[0];
  return { plants, selectedPlantId: current?.id || '', plantName: current?.name || '', plantType: current?.type || '' };
}
export function editMyPlant(draft, changes) {
  const selected = selectedMyPlant(draft);
  if (!selected) return {};
  const plants = getMyPlants(draft).map(plant => plant.id === selected.id ? { ...plant, ...changes, id: plant.id } : plant);
  return myPlantPatch(plants, selected.id);
}
export function removeMyPlant(draft) {
  const selected = selectedMyPlant(draft);
  return myPlantPatch(getMyPlants(draft).filter(plant => plant.id !== selected?.id), null);
}
export function validateMyProfile(profile) {
  if (!String(profile.name || '').trim()) return '닉네임을 입력해 주세요.';
  if (String(profile.name).trim().length > 30) return '닉네임은 30자 이내로 입력해 주세요.';
  if (!['여성', '남성', '선택 안 함'].includes(profile.gender)) return '성별을 선택해 주세요.';
  if (String(profile.age || '').trim() && (!Number.isInteger(Number(profile.age)) || Number(profile.age) < 1 || Number(profile.age) > 120)) return '나이를 확인해 주세요.';
  if (!['초보 식집사', '중급 식집사', '프로 식집사'].includes(profile.mastery)) return '식집사 단계를 선택해 주세요.';
  return '';
}
export function validateMyPassword({ current, password, confirmation }) {
  if (!current) return '현재 비밀번호를 입력해 주세요.';
  if (password.length < 8 || !/[A-Za-z]/.test(password) || !/\d/.test(password)) return '새 비밀번호는 8자 이상, 영문과 숫자를 포함해 주세요.';
  if (current === password) return '현재 비밀번호와 다른 비밀번호를 입력해 주세요.';
  if (password !== confirmation) return '새 비밀번호가 일치하지 않아요.';
  return '';
}
export function validateMyPhotoFile(file) {
  if (!file || !/^image\/(png|jpeg|webp|gif|avif|heic|heif)$/i.test(file.type)) return '이미지 파일을 선택해 주세요.';
  if (file.size > 3 * 1024 * 1024) return '사진은 3MB 이하로 선택해 주세요.';
  return '';
}
export function readMyPhoto(file) {
  return new Promise((resolve, reject) => {
    const error = validateMyPhotoFile(file); if (error) { reject(new Error(error)); return; }
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('사진을 불러오지 못했어요. 다시 선택해 주세요.'));
    reader.onload = () => { const image = new window.Image(); image.onload = () => resolve(String(reader.result)); image.onerror = () => reject(new Error('사진을 표시할 수 없어요. JPG나 PNG로 선택해 주세요.')); image.src = String(reader.result); };
    reader.readAsDataURL(file);
  });
}
