import React from '../vendor/react.mjs';
import { ROUTES } from './flow.js';
import { MY_OVERLAY_PARENTS, getMyPlants, selectedMyPlant, myPlantPatch, editMyPlant, removeMyPlant, formatMyTime, validateMyProfile, validateMyPassword, readMyPhoto } from './my-flow.js';

const mh = React.createElement;
const myArt = (asset, name, props = {}) => mh('img', { src: asset(name), alt: '', draggable: false, ...props });

function MyPage({ route, children, className = '' }) {
  return mh('section', { className: 'screen my-screen ' + className, 'data-route': route, 'data-node-id': ROUTES[route]?.node }, children);
}
function MyField({ label, children, ...props }) {
  return mh('label', { className: 'my-field' }, mh('span', null, label), children || mh('input', { ...props }));
}
function MyChoices({ label, options, value, onChange }) {
  return mh('div', { className: 'my-field' }, mh('span', null, label), mh('div', { className: 'my-choices', role: 'group', 'aria-label': label }, ...options.map(([key, text]) => mh('button', { key, type: 'button', className: value === key ? 'is-selected' : '', 'aria-pressed': value === key, onClick: () => onChange(key) }, text))));
}
function MyRow({ label, value, onClick, asset, muted = false }) {
  return mh(onClick ? 'button' : 'div', { type: onClick ? 'button' : undefined, className: 'my-list-row' + (muted ? ' is-muted' : ''), onClick },
    mh('span', null, label), value !== undefined ? mh('span', { className: 'my-row-value' }, value) : null,
    onClick ? myArt(asset, 'my-arrow-24.svg', { width: 24, height: 24 }) : null);
}
function MyStats({ entries }) {
  return mh('div', { className: 'my-stat-list my-glass' }, ...entries.map(([label, value]) => mh('div', { className: 'my-stat-row', key: label }, mh('span', null, label), mh('span', null, value))));
}
function MyPlantPhoto({ plant, asset, large = false }) {
  return mh('span', { className: 'my-plant-photo' + (large ? ' is-large' : '') },
    plant.photo ? mh('img', { src: plant.photo, alt: plant.name, className: 'is-user-photo' }) : mh('span', null, myArt(asset, 'my-plant.webp', { className: 'my-original-plant' })));
}

function MyMain({ asset, navigate, draft, updateDraft, state }) {
  const plants = getMyPlants(draft);
  return mh(MyPage, { route: 'my', className: 'my-main' },
    mh('button', { type: 'button', className: 'my-profile-card my-glass', onClick: () => navigate('my-profile', { duration: 350 }) },
      mh('span', { className: 'my-profile-icon' }, state.avatar ? mh('img', { src: state.avatar, alt: '내 프로필 사진', className: 'my-avatar-photo' }) : myArt(asset, 'my-human-28.svg', { width: 28, height: 28 })),
      mh('span', { className: 'my-profile-copy' }, mh('strong', null, (draft.name || '다람') + '님'), mh('span', null, '새록과 함께한 지 221일')),
      myArt(asset, 'my-arrow-18.svg', { width: 18, height: 18 })),
    mh('div', { className: 'my-section-heading' }, mh('h1', null, '내 식물 · 디바이스'), mh('button', { type: 'button', onClick: () => navigate('my-add-plant', { duration: 0 }) }, '추가')),
    mh('div', { className: 'my-main-plants' }, ...plants.map(plant => mh('button', { type: 'button', className: 'my-plant-row my-glass', key: plant.id, onClick: () => { updateDraft(myPlantPatch(plants, plant.id)); navigate('my-plants', { duration: 350 }); } },
      mh(MyPlantPhoto, { plant, asset }), mh('span', { className: 'my-plant-row-copy' }, mh('strong', null, plant.name), mh('span', null, plant.type + ' · ' + plant.location)), myArt(asset, 'my-arrow-18.svg', { width: 18, height: 18 })))),
    !plants.length ? mh('div', { className: 'my-empty-plants my-glass' }, mh('p', null, '함께할 식물을 추가해 주세요'), mh('button', { type: 'button', className: 'my-soft-button', onClick: () => navigate('my-add-plant', { duration: 0 }) }, '식물 추가하기')) : null,
    mh('div', { className: 'my-list my-glass my-main-list' }, mh(MyRow, { label: '알림 · 방해 금지', asset, onClick: () => navigate('my-notifications', { duration: 350 }) }), mh(MyRow, { label: '계정', asset, onClick: () => navigate('my-account', { duration: 350 }) })));
}

function MyToggle({ label, value, onChange, asset }) {
  return mh('div', { className: 'my-list-row' }, mh('span', null, label), mh('button', { type: 'button', className: 'my-toggle', role: 'switch', 'aria-label': label, 'aria-checked': value, onClick: onChange }, myArt(asset, value ? 'my-toggle-on.svg' : 'my-toggle-off.svg', { width: 44, height: 26 })));
}
function MyNotifications({ state, dispatch, asset, navigate }) {
  const n = state.notifications;
  return mh(MyPage, { route: 'my-notifications', className: 'my-notifications' },
    mh('section', null, mh('h2', { className: 'my-label' }, '알림 받기'), mh('div', { className: 'my-list my-glass' }, ...[['discomfort', '불편 신호 알림'], ['journal', '새 일지 알림'], ['quest', '도전과제 알림']].map(([key, label]) => mh(MyToggle, { key, label, asset, value: n[key], onChange: () => dispatch({ type: 'toggle-notification', key }) })))),
    mh('section', { className: 'my-notification-section' }, mh('h2', { className: 'my-label' }, '하루 알림 상한'), mh('div', { className: 'my-limit-chips', role: 'group', 'aria-label': '하루 알림 상한' }, ...[[3, '3회'], [5, '5회'], [null, '제한 없음']].map(([value, label]) => mh('button', { key: label, type: 'button', className: n.limit === value ? 'is-selected' : '', 'aria-pressed': n.limit === value, onClick: () => dispatch({ type: 'notification-limit', value }) }, label)))),
    mh('section', { className: 'my-notification-section' }, mh('h2', { className: 'my-label' }, '방해 금지'), mh('div', { className: 'my-list my-glass' }, mh(MyToggle, { label: '방해 금지 시간', asset, value: n.dnd, onChange: () => dispatch({ type: 'toggle-notification', key: 'dnd' }) }), mh('button', { type: 'button', className: 'my-list-row my-time-row', onClick: () => navigate('my-dnd', { duration: 0 }) }, mh('span', null, '시간'), mh('span', { className: 'my-row-value' }, formatMyTime(n.start) + ' ~ ' + formatMyTime(n.end))))));
}

function MyAccount({ asset, navigate }) {
  return mh(MyPage, { route: 'my-account' },
    mh('div', { className: 'my-list my-glass' }, mh(MyRow, { label: '이메일', value: 'saerock@email.com' }), mh(MyRow, { label: '로그인 방식', value: '카카오' }), mh(MyRow, { label: '비밀번호 변경', asset, onClick: () => navigate('my-password', { duration: 350 }) })),
    mh('div', { className: 'my-list my-glass my-account-actions' }, mh(MyRow, { label: '로그아웃', asset, onClick: () => navigate('my-logout', { duration: 0 }) }), mh(MyRow, { label: '회원 탈퇴', asset, muted: true, onClick: () => navigate('my-withdraw', { duration: 350 }) })));
}

function MyProfile({ asset, draft, updateDraft, state, dispatch, showToast, navigate }) {
  const [form, setForm] = React.useState({ name: draft.name || '다람', gender: draft.gender || '여성', age: draft.age || '', mastery: draft.mastery || '중급 식집사' });
  const [photo, setPhoto] = React.useState(state.avatar);
  const [loading, setLoading] = React.useState(false);
  const picker = React.useRef(null), alive = React.useRef(true);
  React.useEffect(() => { alive.current = true; return () => { alive.current = false; }; }, []);
  const change = (key, value) => setForm(previous => ({ ...previous, [key]: value }));
  const pick = async event => {
    const file = event.target.files?.[0]; if (!file) return;
    setLoading(true);
    try { const result = await readMyPhoto(file); if (alive.current) setPhoto(result); }
    catch (error) { if (alive.current) showToast(error.message); }
    finally { if (alive.current) setLoading(false); }
  };
  const save = event => {
    event.preventDefault(); const error = validateMyProfile(form); if (error) { showToast(error); return; }
    updateDraft({ ...form, name: form.name.trim(), age: form.age ? Number(form.age) : '' });
    dispatch({ type: 'avatar', photo }); navigate('my', { duration: 350 }); showToast('프로필을 저장했어요.');
  };
  return mh(MyPage, { route: 'my-profile' }, mh('form', { className: 'my-form', onSubmit: save, noValidate: true },
    mh('div', { className: 'my-profile-avatar-edit' }, mh('button', { type: 'button', className: 'my-avatar-edit-button', onClick: () => picker.current?.click(), disabled: loading, 'aria-label': '프로필 사진 변경' }, photo ? mh('img', { src: photo, alt: '프로필 사진', className: 'my-avatar-photo' }) : myArt(asset, 'my-human-40.svg', { width: 40, height: 40 })), mh('button', { type: 'button', onClick: () => picker.current?.click(), disabled: loading }, loading ? '사진 불러오는 중' : '사진 변경'), mh('input', { hidden: true, type: 'file', accept: 'image/*', ref: picker, onChange: pick })),
    mh(MyField, { label: '닉네임', placeholder: '다람', value: form.name, maxLength: 30, autoComplete: 'nickname', onChange: e => change('name', e.target.value) }),
    mh(MyChoices, { label: '성별', options: [['여성', '여성'], ['남성', '남성'], ['선택 안 함', '선택 안 함']], value: form.gender, onChange: value => change('gender', value) }),
    mh(MyField, { label: '나이', placeholder: '나이를 입력해 주세요', value: form.age, inputMode: 'numeric', type: 'number', min: 1, max: 120, onChange: e => change('age', e.target.value) }),
    mh(MyChoices, { label: '식집사 단계', options: [['초보 식집사', '초보'], ['중급 식집사', '중급'], ['프로 식집사', '프로']], value: form.mastery, onChange: value => change('mastery', value) }),
    mh('div', null, mh('button', { type: 'submit', className: 'my-soft-button', disabled: loading }, '저장하기'))));
}

function MyPlants({ asset, draft, state, navigate }) {
  const plant = selectedMyPlant(draft);
  if (!plant) return mh(MyPage, { route: 'my-plants' }, mh('div', { className: 'my-empty-plants my-glass' }, mh('p', null, '등록한 식물이 없어요'), mh('button', { type: 'button', className: 'my-soft-button', onClick: () => navigate('my-add-plant', { duration: 0 }) }, '식물 추가하기')));
  return mh(MyPage, { route: 'my-plants', className: 'my-plants-page' },
    mh('div', { className: 'my-plant-summary my-glass' }, mh(MyPlantPhoto, { plant, asset, large: true }), mh('div', { className: 'my-plant-summary-copy' }, mh('span', { className: 'my-day-badge' }, 'D+' + plant.days), mh('h1', null, plant.name), mh('p', null, plant.type + ' · ' + plant.location))),
    mh('section', null, mh('h2', { className: 'my-label' }, '식물 정보'), mh(MyStats, { entries: [['식물 종류', plant.type], ['함께한 날', plant.days + '일'], ['키운 기간', plant.duration], ['새순 기록', plant.newleafs + '개']] })),
    mh('section', { className: 'my-device-section' }, mh('h2', { className: 'my-label' }, '연결된 디바이스'), ...[['stone', '센서돌', 'my-device-leaf-20.svg', 82, 'my-device'], ['pillow', '바디필로우', 'my-pillow-20.svg', 64, 'my-pillow']].map(([key, name, icon, battery, route]) => mh('button', { key, type: 'button', className: 'my-device-row my-glass', onClick: () => navigate(route, { duration: 350 }) },
      mh('span', { className: 'my-device-row-icon' }, myArt(asset, icon, { width: 20, height: 20 })), mh('span', { className: 'my-device-row-copy' }, mh('strong', null, name), mh('span', null, state.devices[key].connected ? myArt(asset, 'my-status-dot.svg', { width: 6, height: 6 }) : mh('i', { className: 'my-disconnected-dot' }), state.devices[key].connected ? '연결됨 · 배터리 ' + battery + '%' : '연결 해제됨')), myArt(asset, 'my-arrow-16.svg', { width: 16, height: 16 })))),
    mh('div', { className: 'my-plant-edit-actions' }, mh('button', { type: 'button', className: 'my-soft-button', onClick: () => navigate('my-plant-edit', { duration: 0 }) }, '식물 정보 수정')),
    mh('button', { type: 'button', className: 'my-danger-link', onClick: () => navigate('my-plant-delete', { duration: 0 }) }, '이 식물 삭제하기'));
}

function MyDevice({ asset, draft, state, dispatch, navigate, showToast, pillow = false }) {
  const device = pillow ? 'pillow' : 'stone', connected = state.devices[device].connected;
  const [reconnecting, setReconnecting] = React.useState(false);
  React.useEffect(() => {
    if (!reconnecting) return;
    const timer = setTimeout(() => { dispatch({ type: 'device-connection', device, connected: true }); setReconnecting(false); showToast('디바이스를 연결했어요. (시연)'); }, 1200);
    return () => clearTimeout(timer);
  }, [reconnecting, device]);
  const plant = selectedMyPlant(draft);
  return mh(MyPage, { route: pillow ? 'my-pillow' : 'my-device', className: 'my-device-page' },
    mh('section', { className: 'my-device-summary my-glass' }, mh('div', { className: 'my-device-emblem' }, myArt(asset, pillow ? 'my-pillow-20.svg' : 'my-device-leaf-36.svg', { width: pillow ? 20 : 36, height: pillow ? 20 : 36 })), mh('h1', null, pillow ? '바디필로우' : '센서돌'), mh('span', { className: 'my-device-connection-badge' }, connected ? myArt(asset, 'my-status-dot.svg', { width: 6, height: 6 }) : mh('i', { className: 'my-disconnected-dot' }), reconnecting ? '연결 중…' : connected ? '연결됨' : '연결 해제됨')),
    mh('section', null, mh('h2', { className: 'my-label' }, '기기 상태'), mh(MyStats, { entries: [['배터리', connected ? pillow ? '64%' : '82%' : '—'], ['마지막 동기화', connected ? '방금 전' : '연결되지 않음'], ['놓인 곳', plant?.location || '거실 창가'], ['연결된 식물', connected ? plant?.name || '등록된 식물 없음' : '연결되지 않음']] })),
    mh('div', null, mh('button', { type: 'button', className: 'my-soft-button', disabled: reconnecting, onClick: () => setReconnecting(true) }, reconnecting ? '연결 중…' : '다시 연결하기')),
    mh('button', { type: 'button', className: 'my-danger-link', disabled: !connected || reconnecting, onClick: () => navigate(pillow ? 'my-pillow-disconnect' : 'my-disconnect', { duration: 0 }) }, '연결 해제'));
}

function MyPassword({ showToast, navigate }) {
  const [current, setCurrent] = React.useState(''), [password, setPassword] = React.useState(''), [confirmation, setConfirmation] = React.useState('');
  const save = event => {
    event.preventDefault(); const error = validateMyPassword({ current, password, confirmation });
    if (error) { showToast(error); return; }
    setCurrent(''); setPassword(''); setConfirmation(''); navigate('my-account', { duration: 350 }); showToast('비밀번호 변경을 확인했어요. (시연)');
  };
  return mh(MyPage, { route: 'my-password' }, mh('form', { className: 'my-form', onSubmit: save },
    mh(MyField, { label: '현재 비밀번호', type: 'password', autoComplete: 'off', placeholder: '현재 비밀번호 입력', value: current, onChange: event => setCurrent(event.target.value) }),
    mh(MyField, { label: '새 비밀번호', type: 'password', autoComplete: 'off', placeholder: '8자 이상, 영문·숫자 포함', value: password, onChange: event => setPassword(event.target.value) }),
    mh(MyField, { label: '새 비밀번호 확인', type: 'password', autoComplete: 'off', placeholder: '한 번 더 입력해 주세요', value: confirmation, onChange: event => setConfirmation(event.target.value) }),
    mh('div', null, mh('button', { type: 'submit', className: 'my-soft-button' }, '변경하기'))));
}
function MyWithdraw({ navigate }) {
  const [reason, setReason] = React.useState(''), [acknowledged, setAcknowledged] = React.useState(false);
  return mh(MyPage, { route: 'my-withdraw' }, mh('div', { className: 'my-form' },
    mh('div', { className: 'my-withdraw-notice' }, mh('h2', null, '탈퇴하기 전에 확인해 주세요'), mh('p', null, '성장일지, 새순 기록, 도전과제 기록이 모두 사라지고 다시 되돌릴 수 없어요.')),
    mh(MyChoices, { label: '떠나시는 이유를 알려주세요', options: ['자주 쓰지 않아요', '기기 연결이 어려워요', '식물을 더 키우지 않아요', '기타'].map(value => [value, value]), value: reason, onChange: setReason }),
    mh('label', { className: 'my-withdraw-agreement' }, mh('input', { type: 'checkbox', checked: acknowledged, onChange: event => setAcknowledged(event.target.checked) }), mh('span', null, '안내 내용을 모두 확인했어요')),
    mh('button', { type: 'button', className: 'my-withdraw-button', disabled: !reason || !acknowledged, onClick: () => navigate('my-withdraw-confirm', { duration: 0 }) }, '탈퇴하기')));
}

export function MyTab({ route, asset, navigate, draft, updateDraft, state, dispatch, showToast }) {
  const page = MY_OVERLAY_PARENTS[route] || route;
  const props = { route: page, asset, navigate, draft, updateDraft, state, dispatch, showToast };
  if (page === 'my-notifications') return mh(MyNotifications, props);
  if (page === 'my-account') return mh(MyAccount, props);
  if (page === 'my-profile') return mh(MyProfile, props);
  if (page === 'my-plants') return mh(MyPlants, props);
  if (page === 'my-device' || page === 'my-pillow') return mh(MyDevice, { ...props, key: page, pillow: page === 'my-pillow' });
  if (page === 'my-password') return mh(MyPassword, props);
  if (page === 'my-withdraw') return mh(MyWithdraw, props);
  return mh(MyMain, props);
}

function MyTimeWheel({ label, value, onChange }) {
  const list = React.useRef(null);
  const start = React.useRef((value - 30 + 1440) % 1440);
  const values = React.useMemo(() => Array.from({ length: 48 }, (_, i) => (start.current + i * 30) % 1440), []);
  React.useLayoutEffect(() => { if (list.current) list.current.scrollTop = 40; }, []);
  const select = (index, behavior = 'smooth') => { const next = Math.max(0, Math.min(47, index)); onChange(values[next]); list.current?.scrollTo({ top: next * 40, behavior }); };
  return mh('div', { className: 'my-time-wheel-wrap' }, mh('span', null, label), mh('div', { className: 'my-time-wheel', role: 'listbox', 'aria-label': label + ' 시간', tabIndex: 0, ref: list,
    onScroll: event => { const index = Math.max(0, Math.min(47, Math.round(event.currentTarget.scrollTop / 40))); if (values[index] !== value) onChange(values[index]); },
    onKeyDown: event => { if (!['ArrowDown', 'ArrowUp', 'Home', 'End'].includes(event.key)) return; event.preventDefault(); const index = values.indexOf(value); select(event.key === 'Home' ? 0 : event.key === 'End' ? 47 : index + (event.key === 'ArrowDown' ? 1 : -1)); },
  }, ...values.map((minutes, index) => mh('button', { key: minutes, type: 'button', role: 'option', tabIndex: -1, 'aria-selected': minutes === value, className: minutes === value ? 'is-selected' : '', onClick: () => select(index) }, formatMyTime(minutes)))));
}

export function MyOverlay({ route, logicalHeight, asset, draft, updateDraft, state, dispatch, navigate, Toast, onLogout, onWithdraw }) {
  const box = React.useRef(null), photoPicker = React.useRef(null), alive = React.useRef(true);
  const [toast, setToast] = React.useState(''), [toastKey, setToastKey] = React.useState(0);
  const [start, setStart] = React.useState(state.notifications.start), [end, setEnd] = React.useState(state.notifications.end);
  const plant = selectedMyPlant(draft);
  const [form, setForm] = React.useState({ name: plant?.name || '', type: plant?.type || '', location: plant?.location || '거실 창가', duration: plant?.duration || '1~3년', photo: plant?.photo || null });
  const [photoLoading, setPhotoLoading] = React.useState(false);
  const quiet = route === 'my-dnd', editing = route === 'my-plant-edit';
  const close = () => navigate(MY_OVERLAY_PARENTS[route] || 'my', { duration: 0, replace: true });
  const announce = message => { setToast(message); setToastKey(value => value + 1); };
  React.useEffect(() => { alive.current = true; const previous = document.activeElement; box.current?.querySelector('input:not([hidden]), [tabindex="0"], button:not([tabindex="-1"])')?.focus(); return () => { alive.current = false; previous?.focus?.(); }; }, []);
  const trap = event => {
    if (event.key === 'Escape') { event.preventDefault(); close(); }
    if (event.key !== 'Tab') return;
    const controls = [...box.current.querySelectorAll('button, input:not([hidden]), select, [tabindex="0"]')].filter(control => !control.disabled && control.tabIndex !== -1);
    if (event.shiftKey && document.activeElement === controls[0]) { event.preventDefault(); controls.at(-1)?.focus(); }
    else if (!event.shiftKey && document.activeElement === controls.at(-1)) { event.preventDefault(); controls[0]?.focus(); }
  };
  const change = (key, value) => setForm(previous => ({ ...previous, [key]: value }));
  const pickPhoto = async event => {
    const file = event.target.files?.[0]; if (!file) return; setPhotoLoading(true);
    try { const photo = await readMyPhoto(file); if (alive.current) change('photo', photo); }
    catch (error) { if (alive.current) announce(error.message); }
    finally { if (alive.current) setPhotoLoading(false); }
  };
  const savePlant = event => { event.preventDefault(); if (!form.name.trim() || !form.type.trim()) { announce('식물 이름과 종류를 입력해 주세요.'); return; } if (!plant) { announce('먼저 식물을 추가해 주세요.'); return; } updateDraft(editMyPlant(draft, { ...form, name: form.name.trim(), type: form.type.trim(), location: form.location.trim() || '거실 창가' })); close(); };
  const confirmations = {
    'my-logout': ['로그아웃할까요?', '다시 로그인하면 기록을 이어서 볼 수 있어요', '로그아웃', onLogout, '1057:19812'],
    'my-disconnect': ['연결 해제 할까요?', '센서 연결을 해제하면 다시 등록해야 해요.', '연결 해제', () => { dispatch({ type: 'device-connection', device: 'stone', connected: false }); close(); }, '884:16345'],
    'my-pillow-disconnect': ['연결 해제 할까요?', '필로우 연결을 해제하면 다시 등록해야 해요.', '연결 해제', () => { dispatch({ type: 'device-connection', device: 'pillow', connected: false }); close(); }],
    'my-plant-delete': ['이 식물을 삭제할까요?', '내 식물 목록에서 삭제돼요.', '삭제하기', () => { const patch = removeMyPlant(draft); updateDraft(patch); navigate(patch.plants.length ? 'my' : 'home-empty', { duration: 350, replace: true }); }],
    'my-withdraw-confirm': ['정말 탈퇴하시겠어요?', '이 기기에 저장된 시연 기록이 삭제돼요.', '탈퇴하기', onWithdraw],
  };
  const confirmation = confirmations[route];
  return mh('div', { className: 'my-overlay' + (quiet ? ' my-quiet-overlay' : ''), style: { height: logicalHeight }, onClick: close },
    quiet ? mh('section', { className: 'my-quiet-sheet', ref: box, role: 'dialog', 'aria-modal': true, 'aria-labelledby': 'my-quiet-title', onKeyDown: trap, onClick: event => event.stopPropagation(), 'data-node-id': '884:16121' },
      mh('div', { className: 'my-sheet-handle' }), mh('div', { className: 'my-quiet-heading' }, mh('h2', { id: 'my-quiet-title' }, '방해 금지 시간'), mh('p', null, '이 시간에는 알림을 보내지 않아요')),
      mh('div', { className: 'my-time-wheels' }, mh(MyTimeWheel, { label: '시작', value: start, onChange: setStart }), mh(MyTimeWheel, { label: '종료', value: end, onChange: setEnd })),
      mh('div', { className: 'my-overlay-actions' }, mh('button', { type: 'button', onClick: close }, '취소'), mh('button', { type: 'button', onClick: () => { if (start === end) { announce('시작과 종료 시간을 다르게 선택해 주세요.'); return; } dispatch({ type: 'quiet-hours', start, end }); close(); } }, '적용하기')))
      : editing ? mh('form', { className: 'my-edit-plant-dialog', ref: box, role: 'dialog', 'aria-modal': true, 'aria-labelledby': 'my-edit-plant-title', onKeyDown: trap, onClick: event => event.stopPropagation(), onSubmit: savePlant },
        mh('div', { className: 'home-plant-dialog-top' }, mh('div', null, mh('h2', { id: 'my-edit-plant-title' }, '식물 정보 수정'), mh('p', null, '함께하는 식물 정보를 알려주세요')), mh('button', { type: 'button', className: 'home-plant-close', onClick: close, 'aria-label': '닫기' }, myArt(asset, 'home-close.svg', { width: 16, height: 16 }))),
        mh('button', { type: 'button', className: 'my-edit-photo-button', onClick: () => photoPicker.current?.click(), disabled: photoLoading }, mh(MyPlantPhoto, { plant: { ...plant, photo: form.photo }, asset, large: true }), mh('span', null, photoLoading ? '사진 불러오는 중' : '사진 변경')),
        mh('input', { type: 'file', hidden: true, accept: 'image/*', ref: photoPicker, onChange: pickPhoto }),
        mh(MyField, { label: '식물 이름', value: form.name, maxLength: 40, onChange: event => change('name', event.target.value) }), mh(MyField, { label: '식물 종류', value: form.type, maxLength: 40, onChange: event => change('type', event.target.value) }), mh(MyField, { label: '놓인 곳', value: form.location, maxLength: 30, onChange: event => change('location', event.target.value) }),
        mh(MyField, { label: '키운 기간' }, mh('select', { value: form.duration, onChange: event => change('duration', event.target.value) }, ...[...new Set([form.duration, '1~3개월', '3~6개월', '6개월~1년', '1~3년', '3년 이상'])].map(value => mh('option', { value, key: value }, value)))),
        mh('div', { className: 'my-overlay-actions' }, mh('button', { type: 'button', onClick: close }, '취소'), mh('button', { type: 'submit', disabled: photoLoading }, '저장하기')))
      : confirmation ? mh('section', { className: 'my-confirm-dialog', ref: box, role: 'dialog', 'aria-modal': true, 'aria-labelledby': 'my-confirm-title', onKeyDown: trap, onClick: event => event.stopPropagation(), 'data-node-id': confirmation[4] },
        mh('h2', { id: 'my-confirm-title' }, confirmation[0]), mh('p', null, confirmation[1]), mh('div', { className: 'my-overlay-actions' }, mh('button', { type: 'button', onClick: close }, '취소'), mh('button', { type: 'button', className: route === 'my-withdraw-confirm' || route === 'my-plant-delete' ? 'my-destructive-confirm' : '', onClick: confirmation[3] }, confirmation[2]))) : null,
    mh(Toast, { message: toast, restartKey: toastKey, onDismiss: () => setToast('') }));
}
