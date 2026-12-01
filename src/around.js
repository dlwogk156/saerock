import React from '../vendor/react.mjs';
import { validateAroundTool } from './around-flow.js';

const ah = React.createElement;
const aroundArt = (asset, name, props = {}) => ah('img', { src: asset(name), alt: '', draggable: false, ...props });

function AroundCompletedQuest({ title, date, children, asset }) {
  const [expanded, setExpanded] = React.useState(false);
  const id = React.useId();
  return ah('article', { className: 'around-completed-quest' },
    ah('button', { type: 'button', className: 'around-completed-header', 'aria-expanded': expanded, 'aria-controls': id, onClick: () => setExpanded(value => !value) },
      ah('span', { className: 'around-quest-check' }, aroundArt(asset, 'around-quest-check.svg', { width: 18, height: 18 })),
      ah('span', { className: 'around-completed-label' }, ah('strong', null, title), ah('span', null, date)),
      aroundArt(asset, 'around-chevron.svg', { width: 30, height: 28, className: expanded ? 'is-expanded' : '' })),
    expanded ? ah('div', { className: 'around-completed-body', id }, children) : null);
}

function AroundMission({ asset, navigate, completed }) {
  const [flipped, setFlipped] = React.useState(false);
  return ah('div', { className: 'around-mission' + (flipped ? ' is-flipped' : ''), 'data-node-id': '1113:23512' },
    ah('div', { className: 'around-mission-rotation' },
      ah('article', { className: 'around-mission-face around-mission-front', inert: flipped ? true : undefined },
        ah('div', { className: 'around-mission-heading' }, ah('p', null, aroundArt(asset, 'typography/around-mission-number.svg', { width: 88, height: 28, className: 'figma-type-label', alt: '도전과제 4' })), ah('h2', null, aroundArt(asset, 'typography/around-mission-title.svg', { width: 269, height: 36, className: 'figma-type-label', alt: '나무젓가락 지지대 만들기' }))),
        aroundArt(asset, 'around-mission-plant.svg', { className: 'around-mission-plant', width: 184, height: 193 }),
        ah('p', { className: 'around-mission-description' }, '줄기가 길어 허리가 꺾이고 있어요.', ah('br'), '나무젓가락을 활용해 지지대를 만들어보세요.'),
        ah('button', { type: 'button', className: 'around-mission-primary', onClick: () => setFlipped(true), 'aria-label': '도전 인증하기, 사진 업로드 면 열기' }, completed ? '인증 다시 보기' : '도전 인증하기')),
      ah('article', { className: 'around-mission-face around-mission-back', inert: flipped ? undefined : true },
        ah('div', { className: 'around-mission-heading' }, ah('p', null, '도전과제 4'), ah('h2', null, aroundArt(asset, 'typography/around-upload-title.svg', { width: 170, height: 36, className: 'figma-type-label', alt: '인증사진 업로드' }))),
        ah('button', { type: 'button', className: 'around-camera-button', onClick: () => navigate('around-upload', { duration: 0 }), 'aria-label': '인증사진 선택' }, aroundArt(asset, 'around-camera.svg', { width: 184, height: 179 })),
        ah('h3', null, aroundArt(asset, 'typography/around-upload-hint.svg', { width: 226, height: 24, className: 'figma-type-label', alt: '눌러서 사진을 찍거나 가져오세요' })),
        ah('p', { className: 'around-mission-description' }, '나무젓가락 지지대와 줄기가', ah('br'), '한 화면에 함께 보이도록 찍어주세요.'),
        ah('button', { type: 'button', className: 'around-mission-primary', onClick: () => navigate('around-upload', { duration: 0 }) }, '사진 업로드하기'))),
    flipped ? ah('button', { type: 'button', className: 'around-card-reset', onClick: () => setFlipped(false), 'aria-label': '도전과제 설명으로 돌아가기' }, '설명 보기') : null);
}

function AroundMain({ asset, navigate, state }) {
  const completedCount = state.missionCompleted ? 2 : 1;
  const markers = [{ x: 67, y: 103, width: 74 }, { x: 164, y: 165, width: 57 }, { x: 224, y: 79, width: 57 }];
  return ah('section', { className: 'screen around-screen', 'data-node-id': '884:15857' },
    ah('section', { className: 'around-summary' },
      ah('div', { className: 'around-summary-top' }, ah('div', null, ah('h1', null, '우리집 도전과제'), ah('p', null, '새록 스톤이 집 환경을 스캔하고', ah('br'), '도전과제를 생성했어요!')),
        ah('div', { className: 'around-summary-trophy' }, aroundArt(asset, 'around-trophy.svg', { width: 81, height: 106 }))),
      ah('div', { className: 'around-summary-progress' }, ah('span', null, '열린 과제'), ah('div', { className: 'around-progress-bar', role: 'progressbar', 'aria-label': '열린 도전과제', 'aria-valuemin': 0, 'aria-valuemax': 8, 'aria-valuenow': 2 }, ah('i')), ah('strong', null, '2 / 8'))),
    ah('section', { className: 'around-quests' },
      ah('h2', { className: 'around-section-label' }, '열린 과제'),
      state.missionCompleted ? ah('div', { className: 'around-no-open-quest' }, ah('p', null, '열린 도전과제를 모두 완료했어요!'), ah('button', { type: 'button', onClick: () => navigate('around-scan', { duration: 350 }) }, '우리집 다시 살펴보기')) : ah(AroundMission, { asset, navigate }),
      ah('h2', { className: 'around-section-label around-done-label' }, '완료한 과제'),
      state.missionCompleted ? ah(AroundCompletedQuest, { asset, title: '나무젓가락 지지대 만들기', date: '인증 완료' },
        ah('img', { className: 'around-completed-photo', src: state.photo, alt: '지지대 만들기 인증사진' }), ah('button', { type: 'button', onClick: () => navigate('around-complete', { duration: 350 }) }, '인증 보기')) : null,
      ah(AroundCompletedQuest, { asset, title: '가습기 곁으로 옮기기', date: '10월 6일 열림' }, ah('p', null, '식물을 가습기 가까이로 옮겨 습도를 맞췄어요.')),
      ah('section', { className: 'around-reward' }, aroundArt(asset, 'around-count-glow.svg', { width: 331, height: 143, className: 'around-reward-glow' }),
        aroundArt(asset, 'around-trophy-progress.svg', { width: 79, height: 104, className: 'around-reward-trophy' }), ah('strong', null, completedCount), ah('p', null, '도전과제 3개를 완료하면', ah('br'), '새로운 호흡 사운드가 열려요')),
      ah('section', { className: 'around-locked-section' }, ah('h2', { className: 'around-section-label' }, '잠긴 과제'),
        ah('div', { className: 'around-locked-list' }, ...Array.from({ length: 5 }, (_, index) => ah('div', { key: index, className: 'around-locked-item', 'aria-label': '잠긴 도전과제' }, aroundArt(asset, 'around-lock.svg', { width: 31, height: 31 }), ah('span', null, '???')))))),
    ah('h2', { className: 'around-scan-heading' }, '스캔하기'),
    ah('section', { className: 'around-house-card' },
      aroundArt(asset, 'around-house.svg', { width: 259, height: 183, className: 'around-house-art' }),
      ...state.tools.slice(0, 3).map((name, index) => ah('div', { key: index, className: 'around-map-marker', style: { left: markers[index].x, top: markers[index].y, minWidth: markers[index].width } },
        ah('div', { className: 'around-map-bubble' }, name, aroundArt(asset, 'around-bubble-tail.svg', { width: 22, height: 13 })), aroundArt(asset, 'around-map-dot.svg', { width: 38, height: 38 }))),
      ah('div', { className: 'around-house-heading' }, ah('div', null, ah('h2', null, '우리집 스캔현황'), ah('p', null, '플러스 버튼을 눌러 도구를 추가해보세요.')),
        ah('button', { type: 'button', className: 'around-round-button', onClick: () => navigate('around-tool', { duration: 0 }), 'aria-label': '새 도구 추가' }, aroundArt(asset, 'plus.svg', { width: 24, height: 24 })))),
    state.tools.length > 3 ? ah('ul', { className: 'around-added-tools', 'aria-label': '추가한 도구' }, ...state.tools.slice(3).map(name => ah('li', { key: name }, name))) : null,
    ah('button', { type: 'button', className: 'around-rescan-button', onClick: () => navigate('around-scan', { duration: 350 }) }, ah('span', null, ah('strong', null, '다시 스캔하기'), ah('span', null, '집에 변화가 생겼나요?', ah('br'), '다시 스캔하고 재밌는 도전과제를 만나보세요.')), ah('span', { className: 'around-round-button' }, aroundArt(asset, 'arrow-right.svg', { width: 18, height: 18 }))));
}

function AroundPhotoCheck({ asset, navigate, state, dispatch }) {
  const [step, setStep] = React.useState(0);
  React.useEffect(() => {
    if (!state.photo) return;
    const timers = [1, 2, 3].map(value => setTimeout(() => setStep(value), value * 1100));
    timers.push(setTimeout(() => { dispatch({ type: 'complete', date: new Date().toISOString() }); navigate('around-complete', { duration: 350, replace: true }); }, 4600));
    return () => timers.forEach(clearTimeout);
  }, [state.photo]);
  if (!state.photo) return ah('section', { className: 'screen around-detail-screen', 'data-node-id': '884:16048' }, ah('div', { className: 'around-empty-photo' }, ah('h1', null, '인증할 사진을 선택해 주세요'), ah('p', null, '지지대와 식물이 함께 보이는 사진을 올려주세요.'), ah('button', { type: 'button', onClick: () => navigate('around-upload', { duration: 0, replace: true }) }, '사진 선택하기')));
  return ah('section', { className: 'screen around-detail-screen', 'data-node-id': '884:16048' },
    ah('div', { className: 'around-photo-check' }, ah('img', { src: state.photo, alt: '확인 중인 인증사진' }), ah('div', { className: 'around-photo-scan-beam', 'aria-hidden': true })),
    ah('div', { className: 'around-check-description' }, ah('h1', null, '사진을 확인하고 있어요'), ah('p', null, 'AI가 미션을 실천했는지 살펴보는 중이에요'), ah('span', { className: 'around-demo-label' }, '프로토타입 시연')),
    ah('ol', { className: 'around-check-stepper', 'aria-label': '인증 진행 상황', 'aria-live': 'polite' }, ...['사진 업로드', '식물 확인', '지지대 설치 확인', '미션 완료'].map((label, index) => ah('li', { key: label, className: index === step ? 'is-current' : index < step ? 'is-done' : '' },
      ah('span', { className: 'around-step-marker' }, aroundArt(asset, index <= step ? 'around-step-active.svg' : 'around-step-wait.svg', { width: 24, height: 24 }), index < 3 ? aroundArt(asset, 'around-step-line.svg', { width: 2, height: 30 }) : null),
      ah('span', null, ah('strong', null, label), ah('span', null, index < step ? '완료' : index === step ? '확인 중…' : '대기'))))));
}

function AroundCompletion({ asset, navigate, state, draft, showToast }) {
  const [sharing, setSharing] = React.useState(false);
  const [shareFallback, setShareFallback] = React.useState(false);
  const photo = state.photo || asset('around-sample-photo.png');
  const date = state.completedAt ? new Intl.DateTimeFormat('sv-SE', { timeZone: 'Asia/Seoul' }).format(new Date(state.completedAt)).replaceAll('-', '.') : '2026.11.15';
  const caption = `나무 젓가락 지지대 만들기 완료! ${draft.plantName || '오래오래사라라'}와 함께한 지 221일 · SAEROCK`;
  const extension = state.photo?.startsWith('data:image/jpeg;') ? 'jpg' : state.photo?.match(/^data:image\/([a-z]+);/)?.[1] || 'png';
  const share = async () => {
    if (sharing) return;
    setSharing(true);
    try {
      if (navigator.share) {
        const shareData = { title: '새록 도전과제 인증', text: caption };
        if (state.photo) {
          const [header, body] = state.photo.split(',');
          const bytes = Uint8Array.from(atob(body), character => character.charCodeAt(0));
          const file = new File([bytes], 'saerock-mission.' + extension, { type: header.match(/^data:([^;]+)/)[1] });
          if (navigator.canShare?.({ files: [file] })) shareData.files = [file];
        }
        await navigator.share(shareData);
      } else setShareFallback(true);
    } catch (error) { if (error.name !== 'AbortError') setShareFallback(true); }
    finally { setSharing(false); }
  };
  const copyCaption = async () => {
    try { await navigator.clipboard.writeText(caption); showToast('인증 문구를 복사했어요.'); }
    catch { showToast('아래 인증 문구를 길게 눌러 복사해 주세요.'); }
  };
  return ah('section', { className: 'screen around-detail-screen around-completion-screen', 'data-node-id': '884:16064' },
    ah('div', { className: 'around-completion-heading' }, ah('span', null, aroundArt(asset, 'around-complete-check.svg', { width: 34, height: 34 })), ah('h1', null, '미션 완료!')),
    ah('article', { className: 'around-share-card' }, ah('div', { className: 'around-share-photo' }, ah('img', { src: photo, alt: '도전과제 인증 식물 사진', className: state.photo ? '' : 'is-sample' })),
      ah('div', { className: 'around-share-info' }, ah('span', { className: 'around-share-badge' }, '도전과제 인증'), ah('h2', null, '나무 젓가락 지지대 만들기'), ah('p', null, (draft.plantName || '오래오래사라라') + '와 함께한 지 221일'), ah('div', null, ah('span', null, 'SAEROCK'), ah('time', null, date)))),
    ah('div', { className: 'around-completion-actions' }, ah('button', { type: 'button', onClick: () => navigate('around', { duration: 350 }) }, '확인'), ah('button', { type: 'button', disabled: sharing, onClick: share }, sharing ? '공유 준비 중' : '인증 공유하기')),
    shareFallback ? ah('section', { className: 'around-share-fallback', 'aria-label': '인증 공유' }, ah('p', null, caption), ah('div', null, ah('button', { type: 'button', onClick: copyCaption }, '문구 복사'), ah('a', { href: photo, download: 'saerock-mission-photo.' + extension }, '사진 저장'))) : null);
}

function AroundRescan({ asset, navigate, dispatch, showToast }) {
  const [scanning, setScanning] = React.useState(false);
  React.useEffect(() => {
    if (!scanning) return;
    const timer = setTimeout(() => { dispatch({ type: 'scan-complete' }); navigate('around', { duration: 350, replace: true }); showToast('우리집 스캔을 완료했어요.'); }, 3500);
    return () => clearTimeout(timer);
  }, [scanning]);
  return ah('section', { className: 'screen around-detail-screen around-rescan-screen' },
    ah('h1', null, scanning ? '우리집을 살펴보고 있어요' : '우리집 다시 스캔하기'),
    ah('p', null, scanning ? '새록스톤이 집 환경을 확인하고 있어요.' : '새록스톤을 들고 식물 주변을 천천히 살펴보세요.'),
    ah('div', { className: 'around-rescan-illustration' }, aroundArt(asset, 'around-house.svg', { width: 259, height: 183 }), scanning ? ah('div', { className: 'around-rescan-beam', 'aria-hidden': true }) : null),
    ah('span', { className: 'around-demo-label' }, '프로토타입 시연'),
    scanning ? ah('div', { className: 'around-rescan-progress', role: 'status' }, aroundArt(asset, 'spinner.svg', { width: 26, height: 26, className: 'around-scan-spinner' }), '스캔 중…') : ah('button', { type: 'button', className: 'primary-button', onClick: () => setScanning(true) }, '스캔 시작하기'),
    ah('button', { type: 'button', className: 'around-scan-cancel', onClick: () => navigate('around', { duration: 350 }) }, scanning ? '스캔 취소' : '다음에 스캔하기'));
}

export function AroundTab({ route, navigate, asset, state, dispatch, draft, showToast }) {
  if (route === 'around-check') return ah(AroundPhotoCheck, { asset, navigate, state, dispatch });
  if (route === 'around-complete') return ah(AroundCompletion, { asset, navigate, state, draft, showToast });
  if (route === 'around-scan') return ah(AroundRescan, { asset, navigate, dispatch, showToast });
  return ah(AroundMain, { asset, navigate, state });
}

export function AroundOverlay({ route, navigate, asset, state, dispatch, logicalHeight, Toast }) {
  const [name, setName] = React.useState('');
  const [toast, setToast] = React.useState('');
  const [toastKey, setToastKey] = React.useState(0);
  const [loading, setLoading] = React.useState(false);
  const box = React.useRef(null), camera = React.useRef(null), album = React.useRef(null), folder = React.useRef(null);
  const alive = React.useRef(true);
  const tool = route === 'around-tool';
  const close = () => navigate('around', { duration: 0, replace: true });
  const announce = message => { setToast(message); setToastKey(value => value + 1); };
  React.useEffect(() => { alive.current = true; const previous = document.activeElement; box.current?.querySelector('button')?.focus(); return () => { alive.current = false; previous?.focus?.(); }; }, []);
  const trap = event => {
    if (event.key === 'Escape') { event.preventDefault(); close(); }
    if (event.key !== 'Tab') return;
    const controls = [...box.current.querySelectorAll('button, input:not([hidden])')].filter(el => !el.disabled);
    if (event.shiftKey && document.activeElement === controls[0]) { event.preventDefault(); controls.at(-1)?.focus(); }
    else if (!event.shiftKey && document.activeElement === controls.at(-1)) { event.preventDefault(); controls[0]?.focus(); }
  };
  const submit = event => {
    event.preventDefault(); const error = validateAroundTool(name, state.tools); if (error) { announce(error); return; }
    dispatch({ type: 'add-tool', name }); close();
  };
  const pick = event => {
    const file = event.target.files?.[0]; if (!file) return;
    if (!/^image\/(png|jpeg|webp|gif|avif|heic|heif)$/i.test(file.type)) { announce('JPG, PNG 등 이미지 파일을 선택해 주세요.'); return; }
    if (file.size > 3 * 1024 * 1024) { announce('사진은 3MB 이하로 선택해 주세요.'); return; }
    setLoading(true);
    const reader = new FileReader();
    reader.onload = () => {
      if (!alive.current) return;
      const photo = String(reader.result), image = new window.Image();
      image.onload = () => { if (!alive.current) return; dispatch({ type: 'photo', photo }); navigate('around-check', { duration: 350, replace: true }); };
      image.onerror = () => { if (!alive.current) return; setLoading(false); announce('사진을 표시할 수 없어요. JPG나 PNG 파일로 선택해 주세요.'); };
      image.src = photo;
    };
    reader.onerror = () => { if (alive.current) { setLoading(false); announce('사진을 불러오지 못했어요. 다시 선택해 주세요.'); } };
    reader.readAsDataURL(file);
  };
  return ah('div', { className: 'around-overlay' + (tool ? '' : ' around-photo-overlay'), style: { height: logicalHeight }, onClick: close },
    tool ? ah('form', { className: 'home-plant-dialog around-tool-dialog', role: 'dialog', 'aria-modal': true, 'aria-labelledby': 'around-tool-title', ref: box, onKeyDown: trap, onClick: event => event.stopPropagation(), onSubmit: submit, 'data-node-id': '996:4846' },
      ah('div', { className: 'home-plant-dialog-top' }, ah('div', null, ah('h2', { id: 'around-tool-title' }, '새 도구 추가'), ah('p', null, '우리집에 있는 도구 이름을 적어주세요')),
        ah('button', { type: 'button', className: 'home-plant-close', 'aria-label': '닫기', onClick: close }, aroundArt(asset, 'home-close.svg', { width: 16, height: 16 }))),
      ah('label', { className: 'home-plant-field' }, ah('span', null, '도구 이름'), ah('input', { value: name, onChange: event => { setName(event.target.value); setToast(''); }, placeholder: '예: 가습기, 분무기, 식물등', autoComplete: 'off', maxLength: 24 })),
      ah('div', { className: 'home-plant-actions' }, ah('button', { type: 'button', onClick: close }, '취소'), ah('button', { type: 'submit' }, '추가하기')))
      : ah('section', { className: 'around-photo-sheet', role: 'dialog', 'aria-modal': true, 'aria-labelledby': 'around-photo-title', ref: box, onKeyDown: trap, onClick: event => event.stopPropagation(), 'data-node-id': '1002:6407' },
        ah('div', { className: 'around-sheet-handle', 'aria-hidden': true }), ah('h2', { id: 'around-photo-title' }, loading ? '사진을 불러오고 있어요' : '인증사진 올리기'),
        ...[['사진 찍기', camera], ['앨범에서 가져오기', album], ['폴더에서 가져오기', folder]].map(([label, ref]) => ah('button', { type: 'button', key: label, disabled: loading, onClick: () => ref.current?.click() }, label)),
        ah('input', { hidden: true, type: 'file', accept: 'image/*', capture: 'environment', ref: camera, onChange: pick }),
        ah('input', { hidden: true, type: 'file', accept: 'image/*', ref: album, onChange: pick }),
        ah('input', { hidden: true, type: 'file', accept: 'image/*', ref: folder, onChange: pick }),
        ah('button', { type: 'button', className: 'around-sheet-cancel', onClick: close }, '취소')),
    ah(Toast, { message: toast, restartKey: toastKey, onDismiss: () => setToast('') }));
}
