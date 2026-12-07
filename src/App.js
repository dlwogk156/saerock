import React, { createRoot, flushSync } from '../vendor/react.mjs';

import { ROUTES, PLANTS, DURATIONS, LEVELS, PROBLEMS, resolveRoute, toggleProblem, validateStep, validateSignup, serializableDraft, scaleForWidth, INITIAL_SOUND, soundReducer, touchAnalysisReturnTarget } from './flow.js';
import { RoomScan } from './room-scan.js';
import { AppHeader, AppFooter, AppViewport } from './layout.js';
import { AroundTab, AroundOverlay } from './around.js';
import { INITIAL_AROUND, aroundReducer, restoreAroundState } from './around-flow.js';
import { MyTab, MyOverlay } from './my.js';
import { TouchTab, touchNavigationTarget, TOUCH_OVERLAY_PARENTS } from './tabs/touch.js';
import { restoreMyState, myReducer, MY_TITLES, MY_OVERLAY_PARENTS, MY_BACK_ROUTES, getMyPlants, myPlantPatch, selectedMyPlant } from './my-flow.js';

const h = React.createElement;
const { useState, useEffect, useLayoutEffect, useRef } = React;
const ASSETS = './assets/';
const DESIGN = { width: 402, height: 874 };

function readProfile() {
  try {
    return { ...(JSON.parse(sessionStorage.getItem('saerock.profile') || 'null') || {}), ...serializableDraft(JSON.parse(sessionStorage.getItem('saerock.onboarding') || 'null') || {}) };
  } catch {
    return {};
  }
}

function StaticChrome({ height = 874 }) {
  return h(React.Fragment, null,
    h('img', {
      className: 'status-bar', src: ASSETS + 'status-bar.svg',
      width: 402, height: 62, alt: '', 'aria-hidden': true,
      draggable: false,
    }),
    h('img', {
      className: 'home-indicator', src: ASSETS + 'home-indicator.svg',
      width: 393, height: 21, style: { top: height - 21 }, alt: '', 'aria-hidden': true,
      draggable: false,
    }),
  );
}

export function StartScreen({ onStart }) {
  return h('section', {
    className: 'screen start-screen', 'data-node-id': '884:15345',
    'aria-label': '새록 시작',
  },
    h('div', { className: 'start-content' },
      h('div', { className: 'logo-slot', 'data-node-id': '884:15346' },
        h('img', { src: ASSETS + 'saerock-logo.svg', width: 162, height: 133, alt: 'saerock', draggable: false }),
      ),
      h('button', {
        type: 'button', className: 'auth-button google-button',
        'data-node-id': '884:15351', onClick: () => onStart('google'),
      },
        h('img', { className: 'google-mark', src: ASSETS + 'google.svg', width: 35, height: 35, alt: '', draggable: false }),
        h('span', { className: 'google-label' }, '구글 계정으로 시작하기'),
      ),
      h('button', {
        type: 'button', className: 'auth-button email-button',
        'data-node-id': '884:15355', onClick: () => onStart('email'),
      },
        h('img', { className: 'email-mark', src: ASSETS + 'email-glyph.svg', width: 31, height: 49, alt: '', draggable: false }),
        h('span', { className: 'email-label' }, '이메일로 시작하기'),
      ),
      h('button', {
        type: 'button', className: 'login-link',
        'data-node-id': '884:15359', onClick: () => onStart('login'),
      }, '이미 계정이 있어요 ', h('strong', null, '로그인하기')),
    ),
    h(StaticChrome),
  );
}

function Progress({ step = 1 }) {
  return h('div', {
    className: 'progress', 'data-node-id': '884:15405',
    role: 'progressbar', 'aria-label': '식집사 정보 설정',
    'aria-valuemin': 1, 'aria-valuemax': 5, 'aria-valuenow': step,
  }, ...Array.from({ length: 5 }, (_, i) =>
    h('span', { className: 'progress-segment', key: i },
      h('span', { className: i < step ? 'progress-fill is-complete' : 'progress-fill' }),
    ),
  ));
}

export function ProfileScreen({ onBack, onContinue }) {
  const [profile, setProfile] = useState(readProfile);
  const [announcement, setAnnouncement] = useState('');
  const genderRef = useRef(null);
  const change = (key, value) => {
    setProfile(previous => ({ ...previous, [key]: value }));
    setAnnouncement('');
  };
  useEffect(() => {
    try { sessionStorage.setItem('saerock.profile', JSON.stringify(profile)); } catch { /* Storage is optional. */ }
  }, [profile]);

  function submit(event) {
    event.preventDefault();
    if (!profile.gender) {
      genderRef.current?.querySelector('button')?.focus();
      setAnnouncement('성별을 선택해 주세요. 선택 안 함도 가능합니다.');
      return;
    }
    const result = {
      name: String(profile.name || '').trim(), gender: profile.gender,
      age: Number(profile.age),
    };
    const problem = validateStep('profile', result);
    if (problem) { setAnnouncement(problem); return; }
    setAnnouncement('식집사 정보가 저장됐어요.');
    onContinue?.(result);
    window.dispatchEvent(new CustomEvent('saerock:profile-continue', { detail: result }));
  }

  return h('section', {
    className: 'screen profile-screen', 'data-node-id': '884:15402',
    'aria-label': '식집사 정보',
  },
    h('form', { className: 'profile-form', onSubmit: submit },
      h('header', { className: 'profile-heading', 'data-node-id': '884:15404' },
        h(Progress),
        h('h1', { 'data-node-id': '884:15406' }, '식집사님께 궁금한 게 있어요'),
        h('p', { 'data-node-id': '884:15407' }, '알려주신 정보에 맞춰 돌봄 안내를 준비할게요'),
      ),
      h('div', { className: 'profile-fields', 'data-node-id': '884:15408' },
        h('div', { className: 'field', 'data-node-id': '884:15409' },
          h('label', { htmlFor: 'profile-name' }, '이름'),
          h('input', {
            id: 'profile-name', name: 'name', className: 'text-input name-input',
            'data-node-id': '884:15411', type: 'text', placeholder: '이름을 입력해 주세요',
            value: profile.name || '', onChange: event => change('name', event.target.value),
            autoComplete: 'given-name', required: true, maxLength: 30,
          }),
        ),
        h('fieldset', { className: 'field gender-field', 'data-node-id': '884:15412' },
          h('legend', null, '성별'),
          h('div', { className: 'gender-options', ref: genderRef, role: 'group', 'aria-label': '성별' },
            ...['여성', '남성', '선택 안 함'].map((gender, index) =>
              h('button', {
                type: 'button', className: 'pill' + (profile.gender === gender ? ' is-selected' : ''),
                key: gender, 'aria-pressed': profile.gender === gender,
                'data-node-id': `884:${15415 + index}`,
                onClick: () => change('gender', gender),
              }, gender),
            ),
          ),
        ),
        h('div', { className: 'field', 'data-node-id': '884:15418' },
          h('label', { htmlFor: 'profile-age' }, '나이'),
          h('input', {
            id: 'profile-age', name: 'age', className: 'text-input age-input',
            'data-node-id': '884:15420', type: 'number', inputMode: 'numeric',
            placeholder: '나이를 입력해 주세요', value: profile.age || '',
            onChange: event => change('age', event.target.value),
            required: true, min: 1, max: 120, step: 1,
          }),
        ),
      ),
      h('div', { className: 'profile-actions', 'data-node-id': '884:15421' },
        h('button', { type: 'button', className: 'pill back-button', onClick: onBack }, '돌아가기'),
        h('button', { type: 'submit', className: 'pill next-button' }, '넘어가기'),
      ),
      h('p', { className: 'sr-only', role: 'status', 'aria-live': 'polite' }, announcement),
    ),
    h('div', { className: 'header-fade', 'aria-hidden': true }),
    h(ErrorMessage, null, announcement === '식집사 정보가 저장됐어요.' ? '' : announcement),
    h(StaticChrome),
  );
}

const asset = name => ASSETS + name;

function Image({ name, width, height, className, alt = '', ...props }) {
  return h('img', { src: asset(name), width, height, className, alt, draggable: false, ...props });
}
function ErrorMessage({ children }) {
  return children ? h('p', { className: 'form-error', role: 'alert' }, children) : null;
}
function Shell({ route, className = '', children, fade = true }) {
  const appPage = route.startsWith('home') || route.startsWith('around') || route.startsWith('my');
  return h('section', { className: 'screen ' + className, 'data-node-id': ROUTES[route].node, 'data-route': route },
    children, fade && !appPage ? h('div', { className: 'header-fade', 'aria-hidden': true }) : null,
    appPage ? null : h(StaticChrome, { height: ROUTES[route].height }));
}
function AuthField({ label, name, type = 'text', placeholder, value, onChange, autoComplete }) {
  return h('div', { className: 'auth-field' }, h('label', { htmlFor: name }, label),
    h('input', { id: name, name, type, className: 'text-input glass-input', placeholder, value,
      onChange: e => onChange(e.target.value), autoComplete, required: true }));
}
export function AuthScreen({ mode, navigate, openInfo }) {
  const signup = mode === 'signup';
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmation, setConfirmation] = useState('');
  const [terms, setTerms] = useState([false, false, false]);
  const [error, setError] = useState('');
  const labels = ['[필수] 서비스 이용약관 동의', '[필수] 개인정보 수집·이용 동의', '[선택] 새록 소식·혜택 알림 받기'];
  function submit(event) {
    event.preventDefault();
    const problem = signup ? validateSignup({ email, password, confirmation, terms }) : (!email || !password ? '이메일과 비밀번호를 입력해 주세요.' : '');
    if (problem) { setError(problem); return; }
    // Credentials are never persisted or transmitted.
    setPassword(''); setConfirmation('');
    navigate(signup ? 'profile' : 'home', { duration: signup ? 350 : 0 });
  }
  return h(Shell, { route: mode, className: signup ? 'signup-screen' : 'login-screen' },
    h('form', { className: signup ? 'signup-form' : 'login-form', onSubmit: submit },
      h('div', { className: 'auth-heading' },
        h('h1', null, signup ? '새록과 함께 시작해요' : '다시 만나서 반가워요'),
        h('p', null, signup ? '이메일로 간단하게 가입할 수 있어요' : '가입한 이메일로 로그인해 주세요')),
      h(AuthField, { label: '이메일', name: mode + '-email', type: 'email', placeholder: 'example@email.com', value: email, onChange: setEmail, autoComplete: 'email' }),
      h(AuthField, { label: '비밀번호', name: mode + '-password', type: 'password', placeholder: signup ? '8자 이상, 영문·숫자 포함' : '비밀번호 입력', value: password, onChange: setPassword, autoComplete: signup ? 'new-password' : 'current-password' }),
      signup ? h(AuthField, { label: '비밀번호 확인', name: 'signup-confirmation', type: 'password', placeholder: '비밀번호를 한 번 더 입력해 주세요', value: confirmation, onChange: setConfirmation, autoComplete: 'new-password' }) : null,
      signup ? h('div', { className: 'terms-card' },
        h('label', { className: 'agreement-row all-agreements' },
          h('input', { type: 'checkbox', checked: terms.every(Boolean), onChange: () => setTerms(terms.every(Boolean) ? [false, false, false] : [true, true, true]) }),
          h('span', null, '약관에 모두 동의해요')),
        h('div', { className: 'terms-divider' }),
        ...labels.map((label, index) => h('div', { className: 'agreement-row', key: label },
          h('label', null,
            h('input', { type: 'checkbox', checked: terms[index], onChange: () => { setTerms(previous => previous.map((checked, i) => i === index ? !checked : checked)); setError(''); } }),
            h('span', null, label)),
          h('button', { type: 'button', className: 'terms-view', 'aria-label': label + ' 보기', onClick: () => openInfo(label, '등록된 약관이 없습니다. 입력한 정보는 이 브라우저에만 저장됩니다.') }, '보기'))))
        : h('button', { type: 'button', className: 'forgot-password', onClick: () => openInfo('비밀번호를 잊으셨나요?', '비밀번호 재설정 메일을 보낼 수 없어요.') }, '비밀번호를 잊으셨나요?'),
      h('button', { type: 'submit', className: 'primary-button auth-submit' }, signup ? '가입하기' : '로그인'),
      signup ? h('button', { type: 'button', className: 'auth-switch', onClick: () => navigate('login', { duration: 350 }) }, '이미 계정이 있어요 · 로그인') : null),
    signup ? null : h('button', { type: 'button', className: 'login-signup-link auth-switch', onClick: () => navigate('signup', { duration: 350 }) }, '아직 계정이 없어요 · 회원가입'),
    h(ErrorMessage, null, error));
}
function Choice({ selected, children, onClick }) {
  return h('button', { type: 'button', className: 'pill' + (selected ? ' is-selected' : ''), 'aria-pressed': Boolean(selected), onClick }, children);
}
function Field({ label, name, placeholder, value = '', onChange, ...props }) {
  return h('div', { className: 'field' }, h('label', { htmlFor: name }, label),
    h('input', { id: name, name, className: 'text-input', type: 'text', placeholder, value, onChange: e => onChange(e.target.value), required: true, ...props }));
}
export function QuestionnaireScreen({ route, draft, updateDraft, navigate }) {
  const [error, setError] = useState('');
  const headings = {
    plant: ['새록이 지켜볼 식물은 누구인가요?', '식물 종류에 맞는 빛과 물 조건을 살펴볼게요'],
    duration: ['식물을 얼마나 키웠나요?', '키운 기간에 맞춰 안내의 깊이를 조절할게요'],
    mastery: ['스스로를 어느 단계의\n식집사라고 생각하나요?', '선택한 단계에 맞는 말투와 정보로 알려드릴게요'],
    problems: ['현재 겪고 있는 문제가 있나요?', '여러 개 선택할 수 있어요'],
  };
  const [title, description] = headings[route];
  const change = (key, value) => { updateDraft({ [key]: value }); setError(''); };
  const query = String(draft.plantType || '').trim();
  const searchingPlants = query && !PLANTS.includes(query);
  const plantOptions = searchingPlants ? PLANTS.filter(plant => plant.includes(query)) : PLANTS;
  let fields;
  if (route === 'plant') fields = h(React.Fragment, null,
    h(Field, { label: '식물 이름', name: 'plant-name', placeholder: '이름을 지어 주세요', value: draft.plantName, onChange: value => change('plantName', value), maxLength: 30 }),
    h('div', { className: 'field plant-kind' },
      h('label', { htmlFor: 'plant-type' }, '식물 종류'),
      h('div', { className: 'search-input' }, h(Image, { name: 'search.svg', width: 20, height: 20 }),
        h('input', { id: 'plant-type', name: 'plant-type', type: 'search', placeholder: '식물 종류를 검색해 보세요', value: draft.plantType || '', onChange: e => change('plantType', e.target.value), required: true, maxLength: 40, autoComplete: 'off' })),
      h('div', { className: 'frequent-plants' }, h('p', null, searchingPlants ? '검색 결과' : '자주 찾는 식물'),
        h('div', { className: 'choice-grid' }, ...plantOptions.map(plant => h(Choice, { selected: draft.plantType === plant, onClick: () => change('plantType', plant), key: plant }, plant))),
        plantOptions.length ? null : h('p', null, '검색 결과가 없어요. 식물 종류를 직접 입력할 수 있어요.'))));
  if (route === 'duration') fields = h('div', { className: 'choice-grid' }, ...DURATIONS.map(duration => h(Choice, { selected: draft.duration === duration, onClick: () => change('duration', duration), key: duration }, duration)));
  if (route === 'mastery') fields = h('div', { className: 'level-options' }, ...LEVELS.map(([name, detail]) =>
    h('button', { type: 'button', className: 'level-card' + (draft.mastery === name ? ' is-selected' : ''), 'aria-pressed': draft.mastery === name, onClick: () => change('mastery', name), key: name }, h('strong', null, name), h('span', null, detail))));
  if (route === 'problems') fields = h('div', { className: 'choice-grid' }, ...PROBLEMS.map(problem => h(Choice, { selected: draft.problems?.includes(problem), onClick: () => change('problems', toggleProblem(draft.problems || [], problem)), key: problem }, problem)));
  function submit(event) {
    event.preventDefault();
    const problem = validateStep(route, draft);
    if (problem) { setError(problem); return; }
    navigate(ROUTES[route].next, { duration: 400 });
  }
  return h(Shell, { route, className: 'profile-screen questionnaire-screen ' + route + '-screen' },
    h('form', { className: 'profile-form', onSubmit: submit },
      h('header', { className: 'profile-heading' }, h(Progress, { step: ROUTES[route].step }), h('h1', null, title), h('p', null, description)),
      h('div', { className: 'profile-fields' }, fields),
      h('div', { className: 'profile-actions' },
        h('button', { type: 'button', className: 'pill back-button', onClick: () => navigate(ROUTES[route].back, { duration: 400 }) }, '돌아가기'),
        h('button', { type: 'submit', className: 'pill next-button' }, '넘어가기'))),
    h(ErrorMessage, null, error));
}
export function AnimatedCharacter() {
  return h('div', { className: 'animated-character', role: 'img', 'aria-label': '눈을 깜빡이고 기울이는 새록 캐릭터' },
    h('div', { className: 'character-art' }, ...[['face',766,512], ['eye2',113,139], ['eye1',113,139], ['leaf',113,206]].map(([part,width,height]) => h(Image, { name: 'character-' + part + '.svg', width, height, className: 'character-layer character-' + part, key: part, 'aria-hidden': true }))));
}
export function CompletionScreen({ route, draft, navigate, updateDraft }) {
  const done = route === 'done';
  return h(Shell, { route, className: 'completion-screen ' + (done ? 'all-done-screen' : 'setup-intro-screen'), fade: false },
    h('div', { className: 'completion-content' }, h(AnimatedCharacter),
      h('div', { className: 'completion-copy' }, h('h1', null, done ? '모든 준비가 끝났어요!' : '이제 디바이스를 세팅해볼까요?'),
        done ? h('p', null, (draft.plantName || '오래오래사라라') + '와 숨을 맞춰볼까요?', h('br'), '새록스톤과 새록필로우가 곁에서 함께해요.')
          : h('p', null, '새록스톤과 새록필로우를 연결하고', h('br'), '우리집을 스캔해요')),
      done ? h('button', { type: 'button', className: 'start-now', onClick: () => { updateDraft({ onboardingComplete: true }); navigate('home', { duration: 0 }); } }, '지금 시작하기 >') : null));
}
function DeviceCard({ name, connected, pillow }) {
  return h('div', { className: 'device-pair-card' + (connected ? ' is-connected' : '') },
    h('div', { className: 'device-pair-icon' }, h(Image, { name: pillow ? 'device-pillow.svg' : 'device-stone.svg', width: 24, height: 24 })),
    h('div', { className: 'device-pair-text' }, h('h2', null, name), h('p', { role: 'status' }, connected ? '연결됐어요' : '찾는 중이에요…')),
    connected ? h('div', { className: 'device-check' }, h(Image, { name: 'check.svg', width: 14, height: 14 }))
      : h(Image, { name: 'spinner.svg', width: 26, height: 26, className: 'device-spinner', alt: '검색 중' }));
}
function SetupHeading({ scan }) {
  return h('header', { className: 'setup-heading' },
    h('div', { className: 'progress compact-progress', 'aria-label': scan ? '설정 2단계' : '설정 1단계' },
      ...[1, 2].map(i => h('span', { className: 'progress-segment', key: i }, h('span', { className: 'progress-fill' + (i === 1 || scan ? ' is-complete' : '') })))),
    h('h1', null, scan ? '우리집을 스캔해요' : '디바이스를 연결해요'),
    h('p', null, scan ? '스마트폰 카메라로 방을 천천히 둘러보세요' : '전원을 켜고 기다리세요'));
}
export function DeviceScreen({ route }) {
  const [stoneFound, setStoneFound] = useState(false);
  useEffect(() => { if (route !== 'searching') return; const timer = setTimeout(() => setStoneFound(true), 800); return () => clearTimeout(timer); }, [route]);
  return h(Shell, { route, className: 'setup-screen device-screen' }, h(SetupHeading, { scan: false }),
    h('div', { className: 'pair-cards' }, h(DeviceCard, { name: '새록스톤', connected: route === 'paired' || stoneFound }), h(DeviceCard, { name: '새록필로우', pillow: true, connected: route === 'paired' })));
}
function ScanArtwork() {
  return h('div', { className: 'scan-artwork' }, h(Image, { name: 'scan-beam.svg', width: 196, height: 140, className: 'scan-beam' }), h(Image, { name: 'scan-dot.svg', width: 14, height: 14, className: 'scan-dot' }));
}
export function ScanScreen({ route, navigate, askSkip }) {
  const scanning = route === 'scanning';
  if (scanning) return h(Shell, { route, className: 'setup-screen scan-screen' },
    h(SetupHeading, { scan: true }),
    h(RoomScan, {
      onComplete: () => navigate('scanned', { duration: 0, replace: true }),
      onCancel: () => navigate('scan', { duration: 0, replace: true }),
    }));
  return h(Shell, { route, className: 'setup-screen scan-screen' }, h(SetupHeading, { scan: true }), h(ScanArtwork),
    route === 'scan' ? h('div', { className: 'scan-actions' },
      h('button', { type: 'button', className: 'scan-start-button', onClick: () => navigate('scanning', { duration: 0 }) }, h(Image, { name: 'typography/scan-start-label.svg', width: 100, height: 24, className: 'figma-type-label', alt: '스캔 시작하기' })),
      h('button', { type: 'button', className: 'scan-later-button', onClick: askSkip }, '다음에 스캔하기'))
      : h('div', { className: 'scan-progress', role: 'progressbar', 'aria-valuemin': 0, 'aria-valuemax': 100, 'aria-valuenow': 100, 'aria-label': '우리집 스캔 진행률' },
        h('div', { className: 'scan-track' }, h('div', { className: 'scan-fill is-complete' })),
        h('span', { 'aria-hidden': true }, '100%')));
}
const NFC_JOURNAL_URL = 'https://saerock-ochre.vercel.app/#' + ROUTES['touch-calendar'].path;

function NfcTagSetup({ url }) {
  const address = useRef(null);
  const [feedback, setFeedback] = useState('');
  const copyAddress = async () => {
    try {
      await navigator.clipboard.writeText(url);
      setFeedback('주소를 복사했어요.');
    } catch {
      address.current?.focus();
      address.current?.select();
      setFeedback('선택한 주소를 복사해 주세요.');
    }
  };
  return h('div', { className: 'nfc-tag-setup' },
    h('label', { htmlFor: 'nfc-tag-address' }, '태그에 저장할 URL'),
    h('div', { className: 'nfc-tag-address' },
      h('input', { id: 'nfc-tag-address', ref: address, type: 'url', value: url, readOnly: true }),
      h('button', { type: 'button', onClick: copyAddress }, '복사')),
    h('p', { role: 'status', className: 'nfc-tag-copy-status' }, feedback),
    h('p', { className: 'nfc-tag-instruction' }, 'NFC Tools에서 쓰기 → 레코드 추가 → URL / URI를 선택해 주소를 저장하세요.'));
}

export function Modal({ type, title, message, onClose, onSkip, onRetryTag, tagUrl, onOpenJournal }) {
  const boxRef = useRef(null);
  useEffect(() => {
    const previous = document.activeElement;
    boxRef.current?.querySelector('button')?.focus();
    const escape = event => { if (event.key === 'Escape') onClose(); };
    window.addEventListener('keydown', escape);
    return () => { window.removeEventListener('keydown', escape); previous?.focus?.(); };
  }, [onClose]);
  function trap(event) {
    if (event.key !== 'Tab') return;
    const buttons = boxRef.current.querySelectorAll('button:not(:disabled), input[readonly]');
    if (event.shiftKey && document.activeElement === buttons[0]) { event.preventDefault(); buttons[buttons.length - 1].focus(); }
    else if (!event.shiftKey && document.activeElement === buttons[buttons.length - 1]) { event.preventDefault(); buttons[0].focus(); }
  }
  return h('div', { className: 'modal-overlay', onClick: onClose },
    h('div', { ref: boxRef, className: 'modal-card ' + (type === 'skip' ? 'skip-modal' : 'info-modal'), role: 'dialog', 'aria-modal': true, 'aria-labelledby': 'modal-title', 'data-node-id': type === 'skip' ? '884:15721' : undefined, onClick: e => e.stopPropagation(), onKeyDown: trap },
      h('h2', { id: 'modal-title' }, type === 'skip' ? '스캔하지 않고 계속 하시겠어요?' : title),
      h('p', { role: type === 'nfc' ? 'status' : undefined }, type === 'skip' ? '식집사님의 집을 스캔했을 때 결과가 더욱 좋아요.' : message),
      tagUrl ? h(NfcTagSetup, { url: tagUrl }) : null,
      type === 'skip' ? h('div', { className: 'modal-actions' },
        h('button', { type: 'button', className: 'skip-confirm', onClick: onSkip }, '스캔 없이 시작하기'),
        h('button', { type: 'button', className: 'scan-confirm', onClick: onClose }, '스캔 시작하기'))
        : type === 'nfc' ? h('div', { className: 'modal-actions nfc-modal-actions' },
          h('button', { type: 'button', className: 'skip-confirm', onClick: onClose }, '닫기'),
          onRetryTag ? h('button', { type: 'button', className: 'scan-confirm', onClick: onRetryTag }, '다시 시도하기') : null,
          onOpenJournal ? h('button', { type: 'button', className: 'scan-confirm', onClick: onOpenJournal }, '오늘기록 바로 열기') : null)
        : h('button', { type: 'button', className: 'primary-button', onClick: onClose }, '확인')));
}
const HOME_REACTIONS = [
  { name: 'shake', duration: 680, description: '새록이 양옆으로 흔들려요.' },
  { name: 'smile', duration: 1050, description: '새록이 눈웃음을 지어요.' },
  { name: 'bounce', duration: 760, description: '새록이 통통 뛰어요.' },
];

function HomeCharacter() {
  const [reaction, setReaction] = useState(null);
  const nextReaction = useRef(0);
  const timeout = useRef(null);
  useEffect(() => () => clearTimeout(timeout.current), []);

  const reactToTap = () => {
    const next = HOME_REACTIONS[nextReaction.current];
    nextReaction.current = (nextReaction.current + 1) % HOME_REACTIONS.length;
    clearTimeout(timeout.current);
    setReaction(next);
    timeout.current = setTimeout(() => setReaction(null), next.duration);
  };
  const smiling = reaction?.name === 'smile';

  return h(React.Fragment, null,
    h('button', { type: 'button', className: 'home-character-button', 'aria-label': '새록 캐릭터와 교감하기', onClick: reactToTap },
      h('span', { className: 'home-character-motion', 'data-reaction': reaction?.name, 'aria-hidden': true },
        h(Image, { name: 'home-character.svg', width: 402, height: 203, className: 'home-character', hidden: smiling }),
        h(Image, { name: 'home-character-smile.svg', width: 402, height: 203, className: 'home-character', hidden: !smiling }))),
    h('span', { className: 'sr-only', role: 'status' }, reaction?.description));
}

export function HomeArrival({ draft, navigate, route = 'home', onNavigateNode, myState, onTag }) {
  const plantName = draft.plantName || '오래오래사라라';
  const currentPlant = selectedMyPlant(draft);
  const discomfort = route === 'home-discomfort';
  const newleaf = route === 'home-newleaf';
  const canTag = !discomfort && !newleaf;
  return h(Shell, { route, className: 'home-screen' + (newleaf ? ' home-newleaf-screen' : ''), fade: false },
    h('div', { className: 'home-hero' },
      h(Image, { name: 'home-ground.svg', width: 402, height: 123, className: 'home-ground' }),
      h('div', { className: 'home-plant-info' },
        h('div', null, h('span', { className: 'day-badge' }, 'D+' + (currentPlant?.days ?? 221)),
          h('div', { className: 'home-name' }, h(Image, { name: 'home-leaf.svg', width: 24, height: 24 }), h('div', null, h('h1', null, plantName), h('p', null, draft.plantType || '몬스테라')))),
        h('div', { className: 'home-quick-actions' },
          h('button', { type: 'button', className: 'home-add', onClick: () => navigate?.('home-add-plant', { duration: 0 }), 'aria-label': '새 식물 추가' }, h(Image, { name: 'plus.svg', width: 24, height: 24 }), h('span', null, '추가')),
          h('button', { type: 'button', className: 'home-notification', onClick: () => navigate?.('home-notifications', { duration: 350 }), 'aria-label': '알림 열기' }, h(Image, { name: 'bell.svg', width: 24, height: 24 }), h('span', null, '알림'), !draft.notificationsRead ? h('i', null, '1') : null))),
      h(HomeCharacter)),
    h('div', { className: 'home-panel' },
      h('div', { className: 'home-handle' }),
      h('button', { type: 'button', className: 'home-status-card', 'aria-haspopup': canTag ? 'dialog' : undefined, onClick: canTag ? onTag : () => onNavigateNode?.(newleaf ? '884:15810' : '881:23587') }, h('div', { className: 'home-glow-slot' }, discomfort ? h('span', { className: 'home-orb-discomfort', 'aria-hidden': true }) : h(Image, { name: 'home-glow.svg', className: 'home-glow' })),
        h('div', null, h('h2', null, discomfort ? '새록스톤이 상태 변화를 감지했어요' : newleaf ? '새순이 돋았어요' : '휴대폰을 새록스톤에 태깅해주세요'), h('p', null, discomfort ? '새록필로우가 호흡으로 알려주고 있어요.' : plantName + '에게 어떤 변화가 생겼을까요?'))),
      h('div', { className: 'home-device-row' }, ...['새록스톤', '새록필로우'].map((name, index) => { const connected = myState?.devices[index ? 'pillow' : 'stone'].connected !== false; return h('button', { type: 'button', className: 'home-device-card', key: name, onClick: () => navigate?.(index ? 'my-pillow' : 'my-device', { duration: 350 }) }, h('p', { className: 'home-device-status' + (connected ? '' : ' is-disconnected') }, h('i'), connected ? '연결됨' : '연결 해제됨'), h('h2', null, name), h('p', null, connected ? '배터리 82%' : '디바이스를 연결해 주세요')); })),
      ...[['필로우 사운드', 'home-sound.svg', 147, 33], ['필로우 패턴', 'home-pattern.svg', 142, 17]].map(([name, image, width, height], index) => h('button', { className: 'home-entry', key: name, type: 'button', onClick: index === 0 ? () => navigate?.('home-sound', { duration: 350 }) : () => onNavigateNode?.('881:23587') }, h('h2', null, name), h(Image, { name: image, width, height }), h(Image, { name: 'arrow-right.svg', width: 18, height: 18 }))),
      newleaf ? h('div', { className: 'home-newleaf-hint' }, h('span', { className: 'home-hint-dot' }, h(Image, { name: 'home-hint-dot.svg' })), h('p', null, '새순을 발견했군요! touch에서 일지를 열람해 보세요')) : null),
    );
}
export function HomeNotifications({ draft = {}, navigate, updateDraft, onNavigateNode }) {
  const plantName = draft.plantName || '오래오래사라라';
  const sections = [
    ['오늘', [
      ['leaf', '새순이 발견돼 새 일지가 열렸어요', '10분 전', 'touch-journal-detail', true],
      ['bell', plantName + '가 불편 신호를 보냈어요', '2시간 전', 'home-discomfort'],
    ]],
    ['이번 주', [
      ['task', "도전과제 '나무 젓가락 지지대 만들기'를 완료했어요", '어제', 'node:884:15857'],
      ['leaf', '새록필로우가 안정 호흡으로 돌아왔어요', '11월 12일', 'home-sound'],
      ['bell', plantName + '가 불편 신호를 보냈어요', '11월 11일', 'home-discomfort'],
    ]],
  ];
  return h(Shell, { route: 'home-notifications', className: 'home-notifications-screen' },
    ...sections.map(([title, items], index) => h('section', { className: 'home-notification-section' + (index ? ' is-week' : ''), key: title },
      h('h1', null, title), h('div', { className: 'home-notification-list' }, ...items.map(([icon, text, time, target, unread], itemIndex) => h('button', {
        type: 'button', className: 'home-notification-item', key: itemIndex,
        onClick: () => { if (unread) updateDraft?.({ notificationsRead: true }); if (target.startsWith('node:')) onNavigateNode?.(target.slice(5)); else navigate?.(target, { duration: 350 }); },
      }, h('span', { className: 'home-notification-icon' }, h(Image, { name: 'notification-' + icon + '.svg', width: 24, height: 24 })),
      h('span', { className: 'home-notification-copy' }, h('span', null, text), h('time', null, time)),
      unread && !draft.notificationsRead ? h(Image, { name: 'notification-unread.svg', width: 6, height: 6, alt: '읽지 않음' }) : null))))));
}
export function HomeEmpty({ navigate, logicalHeight = 874 }) {
  return h(Shell, { route: 'home-empty', className: 'home-empty-screen' },
    h('div', { className: 'home-empty-content', style: { minHeight: Math.max(620, logicalHeight) } },
      h('div', { className: 'home-empty-card' },
        h('button', { type: 'button', className: 'home-empty-icon', 'aria-label': '식물 추가', onClick: () => navigate?.('home-add-plant', { duration: 0 }) }, h(Image, { name: 'home-empty-plus.svg', width: 32, height: 32 })),
        h('h1', null, '식물을 추가해주세요'), h('p', null, '식물과 디바이스를 등록하고 숨을 맞춰보세요'),
        h('button', { type: 'button', className: 'home-empty-add', onClick: () => navigate?.('home-add-plant', { duration: 0 }) }, h(Image, { name: 'typography/home-empty-add-label.svg', width: 100, height: 24, className: 'figma-type-label', alt: '식물 추가하기' })))));
}
export function AppToast({ message, onDismiss, restartKey = 0 }) {
  useEffect(() => { if (!message) return; const timer = setTimeout(onDismiss, 3000); return () => clearTimeout(timer); }, [message, restartKey]);
  return message ? h('div', { className: 'app-toast-layer', onClick: event => event.stopPropagation() },
    h('div', { className: 'app-toast', role: 'status', 'aria-live': 'polite', 'aria-atomic': true }, message)) : null;
}
export function HomePlantDialog({ onClose, onRegister, logicalHeight = 874 }) {
  const [name, setName] = useState('');
  const [type, setType] = useState('');
  const [photo, setPhoto] = useState(null);
  const [error, setError] = useState('');
  const [toastKey, setToastKey] = useState(0);
  const showError = message => { setError(message); setToastKey(value => value + 1); };
  const boxRef = useRef(null), pickerRef = useRef(null);
  useEffect(() => { const previous = document.activeElement; boxRef.current?.querySelector('button')?.focus(); return () => previous?.focus?.(); }, []);
  const trap = event => {
    if (event.key === 'Escape') { event.preventDefault(); onClose(); }
    if (event.key !== 'Tab') return;
    const controls = [...boxRef.current.querySelectorAll('button, input:not([hidden])')].filter(el => !el.disabled);
    if (event.shiftKey && document.activeElement === controls[0]) { event.preventDefault(); controls[controls.length - 1]?.focus(); }
    else if (!event.shiftKey && document.activeElement === controls[controls.length - 1]) { event.preventDefault(); controls[0]?.focus(); }
  };
  const submit = event => { event.preventDefault(); if (!name.trim() || !type.trim()) { showError('식물 이름과 종류를 입력해 주세요.'); return; } onRegister({ name: name.trim(), type: type.trim(), ...(photo ? { photo } : {}) }); };
  return h('div', { className: 'home-plant-overlay', style: { height: logicalHeight }, onClick: onClose },
    h('form', { className: 'home-plant-dialog', ref: boxRef, role: 'dialog', 'aria-modal': true, 'aria-labelledby': 'home-plant-title', 'data-node-id': '884:15655', onClick: event => event.stopPropagation(), onKeyDown: trap, onSubmit: submit },
      h('div', { className: 'home-plant-dialog-top' }, h('div', null, h('h2', { id: 'home-plant-title' }, '새 식물 등록'), h('p', null, '함께할 식물을 하나 더 알려주세요')),
        h('button', { type: 'button', className: 'home-plant-close', onClick: onClose, 'aria-label': '닫기' }, h(Image, { name: 'home-close.svg', width: 16, height: 16 }))),
      h('div', { className: 'home-plant-photo' },
        h('button', { type: 'button', className: 'home-plant-photo-button', onClick: () => pickerRef.current?.click(), 'aria-label': '식물 사진 추가' }, photo ? h('img', { src: photo, alt: '선택한 식물 사진', className: 'home-plant-photo-preview' }) : h(Image, { name: 'home-camera.svg', width: 28, height: 28 })),
        h('input', { type: 'file', hidden: true, ref: pickerRef, accept: 'image/*', onChange: event => { const file = event.target.files?.[0]; if (!file) return; if (!file.type.startsWith('image/')) { showError('이미지 파일을 선택해 주세요.'); return; } if (file.size > 3 * 1024 * 1024) { showError('사진은 3MB 이하로 선택해 주세요.'); return; } const reader = new FileReader(); reader.onload = () => { setPhoto(String(reader.result)); setError(''); }; reader.onerror = () => showError('사진을 불러오지 못했어요. 다시 선택해 주세요.'); reader.readAsDataURL(file); } }), h('p', null, '사진 추가 (선택)')),
      h('label', { className: 'home-plant-field' }, h('span', null, '식물 이름'), h('input', { value: name, onChange: event => { setName(event.target.value); setError(''); }, placeholder: '이름을 지어 주세요', maxLength: 40, autoComplete: 'off' })),
      h('label', { className: 'home-plant-field' }, h('span', null, '식물 종류'), h('span', { className: 'home-plant-search' }, h(Image, { name: 'search.svg', width: 20, height: 20 }), h('input', { value: type, onChange: event => { setType(event.target.value); setError(''); }, list: 'home-plant-types', placeholder: '식물 종류를 검색해 보세요', maxLength: 40, autoComplete: 'off' }))),
      h('datalist', { id: 'home-plant-types' }, ...PLANTS.map(value => h('option', { key: value, value }))),
      h('div', { className: 'home-plant-actions' }, h('button', { type: 'button', onClick: onClose }, '취소'), h('button', { type: 'submit' }, '등록하기'))),
    h(AppToast, { message: error, restartKey: toastKey, onDismiss: () => setError('') }));
}
export function HomeSoundScreen({ navigate, route = 'home-sound', soundState, dispatchSound }) {
  const [localState, localDispatch] = React.useReducer(soundReducer, { ...INITIAL_SOUND, enabled: route !== 'home-sound-off', playing: route === 'home-sound-off' ? null : 0 });
  const { volume, playing } = soundState || localState;
  const enabled = route !== 'home-sound-off';
  const dispatch = dispatchSound || localDispatch;
  const sounds = [
    ['안정숨', '안정적인 리듬으로 숨쉬어요', '10:00'],
    ['느린숨', '편안한 순간 같이 숨쉬어요', '25:00'],
    ['파도숨', '바다처럼 밀려왔다 빠져요', '07:00'],
    ['파도숨', '바다처럼 밀려왔다 빠져요', '20:00'],
  ];
  const adjustVolume = delta => dispatch({ type: 'volume', value: volume + delta });
  return h(Shell, { route, className: 'sound-screen' + (enabled ? '' : ' is-sound-off') },
    h('div', { className: 'sound-content' },
      h('button', { type: 'button', className: 'sound-power sound-glass', role: 'switch', 'aria-label': '호흡 소리 켜기', 'aria-checked': enabled, onClick: () => { dispatch({ type: 'power', enabled: !enabled }); navigate?.(enabled ? 'home-sound-off' : 'home-sound', { duration: 0 }); } },
        h('span', null, '호흡 소리 켜기'), h(Image, { name: enabled ? 'sound-toggle.svg' : 'sound-toggle-off.svg', width: 44, height: 26, 'aria-hidden': true })),
      h('div', { className: 'sound-volume sound-glass' },
        h('div', { className: 'sound-volume-top' }, h('label', { htmlFor: 'breathing-volume' }, '소리 크기'), h('span', null, volume + '%')),
        h('div', { className: 'sound-volume-row' },
          h('button', { type: 'button', className: 'volume-adjust', 'aria-label': '음량 줄이기', disabled: !enabled || volume === 0, onClick: () => adjustVolume(-20) }, h(Image, { name: 'sound-speaker.svg', width: 14, height: 14 })),
          h('div', { className: 'sound-slider' },
            h('div', { className: 'sound-slider-track' }, h('div', { style: { width: volume + '%' } })),
            h('div', { className: 'sound-knob-slot', style: { left: `calc(${volume}% - 9px)` } }, h(Image, { name: 'sound-knob.svg', width: 30, height: 24 })),
            h('input', { id: 'breathing-volume', type: 'range', min: 0, max: 100, step: 20, value: volume, disabled: !enabled, 'aria-valuetext': volume + '%', onChange: event => dispatch({ type: 'volume', value: event.target.value }) })),
          h('button', { type: 'button', className: 'volume-adjust', 'aria-label': '음량 키우기', disabled: !enabled || volume === 100, onClick: () => adjustVolume(20) }, h(Image, { name: 'sound-speaker.svg', width: 14, height: 14 })))),
      h('section', { className: 'available-sounds', 'aria-labelledby': 'available-sounds-title' },
        h('h1', { id: 'available-sounds-title' }, '새록필로우 호흡 소리'),
        h('div', { className: 'sound-list' }, ...sounds.map(([name, description, duration], index) => {
          const active = enabled && playing === index;
          return h('button', { key: index, type: 'button', className: 'sound-item' + (active ? ' is-playing' : ' sound-glass'), 'aria-label': name + ' ' + duration + (active ? ' 일시정지' : ' 재생'), 'aria-pressed': active, disabled: !enabled, onClick: () => dispatch({ type: 'play', index }) },
            h('span', { className: 'sound-play-disc' }, h(Image, { name: active ? 'sound-pause.svg' : 'sound-play.svg', width: active ? 14 : 18, height: 18 })),
            h('span', { className: 'sound-item-copy' }, h('strong', null, name), h('span', null, active ? '새록필로우에서 재생 중' : description)),
            h('span', { className: 'sound-duration' }, duration),
            h('span', { className: 'sound-orb-slot', 'aria-hidden': true }, h(Image, { name: active ? 'sound-orb-active.svg' : 'sound-orb.svg', width: active ? 103 : 76, height: active ? 103 : 76 })));
        }))),
      h('div', { className: 'locked-sounds-heading' }, h('h2', null, '곧 열리는 소리'), h('span', null, '돌봄을 이어가면 해금돼요')),
      h('div', { className: 'locked-sounds' }, ...[['새순 숨', '네번째 새순이 나면 열려요'], ['비 오는 거리의 숨', '일곱번째 도전과제를 완료하면 열려요']].map(([name, description]) => h('div', { className: 'sound-item locked-sound sound-glass', key: name, 'aria-label': name + ' 잠김' },
        h('span', { className: 'sound-play-disc' }, h(Image, { name: 'sound-lock.svg', width: 18, height: 18 })),
        h('span', { className: 'sound-item-copy' }, h('strong', null, name), h('span', null, description)), h('span', { className: 'sound-duration' }, '잠김'))))),
    );
}
// Repeating video and blurred/looping motion stop while off screen or in a background tab.
// Only play state changes; the original motion, timing and visuals are untouched.
const OFFSCREEN_TARGETS = 'video, .character-layer, .scan-beam.is-moving, .touch-orb-blob, .touch-breath-motion, .touch-live-trace, .touch-live-dot, .around-scan-spinner, .around-rescan-beam, .around-photo-scan-beam';
function useOffscreenPause() {
  useEffect(() => {
    if (typeof IntersectionObserver === 'undefined' || typeof MutationObserver === 'undefined') return undefined;
    const reduced = () => typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches;
    const visible = new WeakMap();
    const sync = element => {
      const run = visible.get(element) !== false && !document.hidden;
      element.classList.toggle('is-offscreen-paused', !run);
      if (element.tagName !== 'VIDEO') return;
      if (!run) element.pause();
      else if (element.paused && element.autoplay && !reduced()) element.play()?.catch?.(() => {});
    };
    const io = new IntersectionObserver(entries => entries.forEach(entry => { visible.set(entry.target, entry.isIntersecting); sync(entry.target); }), { rootMargin: '120px' });
    const observed = new Set();
    let frame = 0;
    const scan = () => {
      frame = 0;
      for (const element of observed) if (!element.isConnected) { io.unobserve(element); observed.delete(element); }
      document.querySelectorAll(OFFSCREEN_TARGETS).forEach(element => { if (!observed.has(element)) { observed.add(element); io.observe(element); } });
    };
    const schedule = () => { if (!frame) frame = requestAnimationFrame(scan); };
    const mo = new MutationObserver(schedule);
    mo.observe(document.getElementById('root') || document.body, { childList: true, subtree: true });
    const onVisibility = () => { document.documentElement.classList.toggle('is-page-hidden', document.hidden); observed.forEach(sync); };
    document.addEventListener('visibilitychange', onVisibility);
    scan();
    return () => { mo.disconnect(); io.disconnect(); if (frame) cancelAnimationFrame(frame); document.removeEventListener('visibilitychange', onVisibility); };
  }, []);
}

// Real phones/tablets only (marked by the desktop stage script); the desktop frame and standalone file keep the design as is.
const isRealDevice = () => typeof document !== 'undefined' && document.documentElement.classList.contains('is-real-device');
// Onboarding content spans design y 120~770; this window (plus margin) is kept and centered, never scrolled.
const ONBOARDING_WINDOW = { top: 104, bottom: 786 };
// The drawn status bar band hidden on real devices; app screens move up by this much.
const STATUS_BAR_TRIM = 62;
export function onboardingFit(viewportWidth, viewportHeight, maxScale) {
  const need = ONBOARDING_WINDOW.bottom - ONBOARDING_WINDOW.top;
  const scale = Math.min(maxScale, viewportHeight / need);
  const visible = viewportHeight / scale;
  const center = (ONBOARDING_WINDOW.top + ONBOARDING_WINDOW.bottom) / 2;
  const offsetY = visible >= 874 ? (visible - 874) / 2 : -Math.min(Math.max(center - visible / 2, 0), 874 - visible);
  return { scale, x: Math.max(0, (viewportWidth - 402 * scale) / 2), y: offsetY * scale };
}

// Space kept under the last item so the GNB sits clear of it (same as the scroll padding).
const GNB_CLEARANCE = 142;
// Real devices: Figma frame heights leave long empty tails on many screens. Shrink the page so the
// last item ends GNB_CLEARANCE above the bottom, and never below one screen (no scroll into blank).
function useTrimBottomWhitespace(enabled, route, scale) {
  useLayoutEffect(() => {
    if (!enabled || typeof MutationObserver === 'undefined') return undefined;
    let frame = 0;
    const measure = () => {
      frame = 0;
      const scroller = document.querySelector('.app-scroll:not(.is-fixed-content)');
      const page = scroller?.firstElementChild;
      if (!page) return;
      // Wrappers (e.g. Around/My route divs) and the frame-height page inside them shrink together.
      const chain = [page];
      while (chain.at(-1).children.length === 1) chain.push(chain.at(-1).firstElementChild);
      chain.forEach(element => { element.style.height = ''; element.style.minHeight = ''; });
      const top = page.getBoundingClientRect().top;
      let last = 0;
      page.querySelectorAll('*').forEach(element => {
        if (element.children.length && !element.matches('button, img, svg, video, p, h1, h2, h3, span, a, li, input, textarea')) return;
        const rect = element.getBoundingClientRect();
        if (rect.width < 2 || rect.height < 2) return;
        const style = getComputedStyle(element);
        if (style.visibility === 'hidden' || style.display === 'none' || Number(style.opacity) === 0) return;
        last = Math.max(last, (rect.bottom - top) / scale);
      });
      const target = Math.max(scroller.clientHeight, Math.ceil(last + GNB_CLEARANCE));
      if (scroller.scrollHeight > target + 4) chain.forEach(element => { if (element.offsetHeight > target) { element.style.height = target + 'px'; element.style.minHeight = '0'; } });
    };
    const schedule = () => { if (!frame) frame = requestAnimationFrame(measure); };
    measure();
    const observer = new MutationObserver(schedule);
    const scroller = document.querySelector('.app-scroll');
    if (scroller) observer.observe(scroller, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ['class', 'aria-expanded', 'aria-pressed', 'aria-checked'] });
    window.addEventListener('resize', schedule);
    const late = setTimeout(schedule, 500);
    return () => { observer.disconnect(); window.removeEventListener('resize', schedule); clearTimeout(late); if (frame) cancelAnimationFrame(frame); };
  }, [enabled, route, scale]);
}

export function App() {
  const [route, setRoute] = useState(() => resolveRoute(location.hash));
  useOffscreenPause();
  const [draft, setDraft] = useState(() => { try { return serializableDraft(JSON.parse(sessionStorage.getItem('saerock.onboarding') || sessionStorage.getItem('saerock.profile') || '{}')); } catch { return {}; } });
  const [modal, setModal] = useState(null);
  const nfcAttempt = useRef(null);
  const stopTagReading = React.useCallback(() => {
    nfcAttempt.current?.abort();
    nfcAttempt.current = null;
  }, []);
  const closeModal = React.useCallback(() => {
    stopTagReading();
    setModal(null);
  }, [stopTagReading]);
  useEffect(() => {
    window.addEventListener('pagehide', closeModal);
    return () => {
      window.removeEventListener('pagehide', closeModal);
      stopTagReading();
    };
  }, [closeModal, stopTagReading]);
  const [appToast, setAppToast] = useState('');
  const [appToastKey, setAppToastKey] = useState(0);
  const [aroundState, dispatchAround] = React.useReducer(aroundReducer, null, () => { try { return restoreAroundState(JSON.parse(sessionStorage.getItem('saerock.around') || 'null')); } catch { return restoreAroundState(null); } });
  const [myState, dispatchMy] = React.useReducer(myReducer, null, () => { try { return restoreMyState(JSON.parse(sessionStorage.getItem('saerock.my') || 'null')); } catch { return restoreMyState(null); } });
  const showAppToast = message => { setAppToast(message); setAppToastKey(value => value + 1); };
  const [width, setWidth] = useState(402);
  const [viewportHeight, setViewportHeight] = useState(() => typeof window === 'undefined' ? 874 : (window.visualViewport?.height || window.innerHeight));
  const realDevice = useState(isRealDevice)[0];
  // Layout height that ignores the on-screen keyboard, so onboarding does not rescale while typing.
  const [stableHeight, setStableHeight] = useState(() => typeof window === 'undefined' ? 874 : window.innerHeight);
  const [soundState, dispatchSound] = React.useReducer(soundReducer, { ...INITIAL_SOUND, enabled: resolveRoute(location.hash) !== 'home-sound-off', playing: resolveRoute(location.hash) === 'home-sound-off' ? null : 0 });
  const previousPage = useRef(route);
  const homeBeforeAdd = useRef('home');
  const myDeviceReturn = useRef('my-plants');
  const analysisReturn = useRef(null);
  if (!analysisReturn.current) { let origin; try { origin = sessionStorage.getItem('saerock.touch.back'); } catch { /* Optional navigation context. */ } analysisReturn.current = ROUTES[origin] && origin.startsWith('home') ? origin : 'touch'; }
  const hostRef = useRef(null), transitionRef = useRef(null), durationRef = useRef(400);
  const updateDraft = patch => setDraft(previous => ({ ...previous, ...patch }));
  const navigate = (next, { duration = 400, replace = false } = {}) => {
    if (['touch-weekly', 'touch-monthly'].includes(next) || next === 'touch' && !route.startsWith('touch')) {
      analysisReturn.current = next === 'touch' ? 'touch' : touchAnalysisReturnTarget(route, analysisReturn.current);
      try { sessionStorage.setItem('saerock.touch.back', analysisReturn.current); } catch { /* Optional navigation context. */ }
    }
    if (next === 'my-device' || next === 'my-pillow') {
      if (route.startsWith('home')) myDeviceReturn.current = route;
      else if (route === 'my-plants') myDeviceReturn.current = 'my-plants';
    }
    if (next === 'home-add-plant' && ['home', 'home-empty', 'home-newleaf', 'home-discomfort'].includes(route)) homeBeforeAdd.current = route;
    durationRef.current = duration; closeModal();
    if (next.startsWith('home-sound')) dispatchSound({ type: 'power', enabled: next !== 'home-sound-off' });
    if (next === 'scanning') updateDraft({ scanSkipped: false });
    if (replace) { history.replaceState(null, '', '#' + ROUTES[next].path); window.dispatchEvent(new HashChangeEvent('hashchange')); }
    else location.hash = ROUTES[next].path;
  };
  useEffect(() => {
    function updateRoute() {
      const next = resolveRoute(location.hash);
      stopTagReading();
      const commit = () => { flushSync(() => { setRoute(next); setModal(null); }); window.scrollTo(0, 0); };
      transitionRef.current?.skipTransition?.();
      document.documentElement.style.setProperty('--route-duration', durationRef.current + 'ms');
      if (durationRef.current && document.startViewTransition && !matchMedia('(prefers-reduced-motion: reduce)').matches) transitionRef.current = document.startViewTransition(commit);
      else commit();
    }
    window.addEventListener('hashchange', updateRoute);
    return () => window.removeEventListener('hashchange', updateRoute);
  }, []);
  useLayoutEffect(() => { const observer = new ResizeObserver(entries => setWidth(entries[0].contentRect.width)); observer.observe(hostRef.current); return () => observer.disconnect(); }, []);
  useLayoutEffect(() => {
    const updateHeight = () => {
      setViewportHeight(window.visualViewport?.height || window.innerHeight);
      if (!/^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement?.tagName || '')) setStableHeight(window.innerHeight);
    };
    updateHeight();
    window.addEventListener('resize', updateHeight);
    window.visualViewport?.addEventListener('resize', updateHeight);
    return () => { window.removeEventListener('resize', updateHeight); window.visualViewport?.removeEventListener('resize', updateHeight); };
  }, []);
  useLayoutEffect(() => {
    const soundSwitch = previousPage.current.startsWith('home-sound') && route.startsWith('home-sound');
    const aroundOverlaySwitch = ['around', 'around-tool', 'around-upload'].includes(previousPage.current) && ['around', 'around-tool', 'around-upload'].includes(route);
    const myOverlaySwitch = (MY_OVERLAY_PARENTS[previousPage.current] || previousPage.current) === (MY_OVERLAY_PARENTS[route] || route) && (MY_OVERLAY_PARENTS[previousPage.current] || MY_OVERLAY_PARENTS[route]);
    const touchOverlaySwitch = (TOUCH_OVERLAY_PARENTS[previousPage.current] || previousPage.current) === (TOUCH_OVERLAY_PARENTS[route] || route) && (TOUCH_OVERLAY_PARENTS[previousPage.current] || TOUCH_OVERLAY_PARENTS[route]);
    if (!soundSwitch && !aroundOverlaySwitch && !myOverlaySwitch && !touchOverlaySwitch) document.querySelector('.app-scroll')?.scrollTo(0, 0);
    previousPage.current = route;
  }, [route]);
  useEffect(() => {
    if (route.startsWith('home-sound')) dispatchSound({ type: 'power', enabled: route !== 'home-sound-off' });
  }, [route]);
  useEffect(() => { try { sessionStorage.setItem('saerock.onboarding', JSON.stringify(serializableDraft(draft))); } catch { /* Optional local persistence. */ } }, [draft]);
  useEffect(() => { try { sessionStorage.setItem('saerock.around', JSON.stringify(aroundState)); } catch { /* Optional session persistence; current state remains usable. */ } }, [aroundState]);
  useEffect(() => { try { sessionStorage.setItem('saerock.my', JSON.stringify(myState)); } catch { /* Optional session persistence. */ } }, [myState]);
  useEffect(() => { const settings = ROUTES[route]; if (!settings.after) return; const timer = setTimeout(() => navigate(settings.next, { duration: 0, replace: true }), settings.after); return () => clearTimeout(timer); }, [route]);
  useEffect(() => {
    document.body.dataset.screen = route;
    document.title = route.startsWith('touch') ? '새록 · Touch' : route.startsWith('my') ? '새록 · My' : route.startsWith('around') ? '새록 · Around' : route.startsWith('home') ? '새록 · 홈' : '새록 · 온보딩';
    // Color at the very top of each screen; Safari tints its status bar area from the page background.
    const homeHero = ['home', 'home-discomfort', 'home-newleaf', 'home-add-plant'].includes(route) && !(Array.isArray(draft.plants) && !draft.plants.length);
    const theme = route === 'start' ? '#008a68' : route === 'setup' || route === 'done' ? '#34c759' : homeHero ? '#078565' : '#f3f7f5';
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', theme);
    const fixed = isRealDevice() && !['touch', 'home', 'around', 'my'].some(tab => route.startsWith(tab));
    document.documentElement.classList.toggle('is-fixed-onboarding', fixed);
    document.documentElement.style.setProperty('--onboarding-background', theme);
    document.documentElement.style.setProperty('--page-top', theme);
  }, [route, Array.isArray(draft.plants) ? draft.plants.length : -1]);
  const openTag = async () => {
    stopTagReading();
    const title = '새록스톤 NFC 태깅';
    if (!window.isSecureContext || window.self !== window.top || typeof window.NDEFReader !== 'function') {
      setModal({
        type: 'nfc', title,
        message: '아이폰은 NFC 태그에 저장된 주소를 시스템 알림으로 열어요. 주소를 저장한 뒤 아이폰 상단을 새록스톤에 가까이 대고 알림을 눌러주세요.',
        tagUrl: NFC_JOURNAL_URL,
        onOpenJournal: () => navigate('touch-calendar', { duration: 0 }),
      });
      return;
    }
    const controller = new AbortController();
    nfcAttempt.current = controller;
    const { signal } = controller;
    const update = message => {
      if (!signal.aborted) setModal({ type: 'nfc', title, message });
    };
    update('NFC 권한을 확인하고 있어요.');
    try {
      const reader = new window.NDEFReader();
      reader.addEventListener('reading', () => {
        if (signal.aborted) return;
        navigate('touch-calendar', { duration: 0 });
      }, { signal });
      reader.addEventListener('readingerror', () => {
        update('태그를 읽지 못했어요. 휴대폰을 뗐다가 새록스톤에 다시 가까이 대세요.');
      }, { signal });
      await reader.scan({ signal });
      update('휴대폰 뒷면을 새록스톤에 가까이 대세요. 태그가 읽히면 오늘기록이 열려요.');
    } catch (error) {
      if (signal.aborted) return;
      stopTagReading();
      const message = error.name === 'NotAllowedError'
        ? '브라우저에서 NFC 권한을 허용하고 다시 시도해 주세요.'
        : '휴대폰의 NFC가 켜져 있는지 확인하고 다시 시도해 주세요.';
      setModal({ type: 'nfc', title, message, onRetryTag: openTag });
    }
  };
  const openInfo = (title, message) => setModal({ type: 'info', title, message });
  const onNavigateNode = node => {
    const target = Object.keys(ROUTES).find(key => ROUTES[key].node === node);
    if (target) { navigate(target, { duration: 350 }); return; }
    window.dispatchEvent(new CustomEvent('saerock:navigate-node', { detail: { node } }));
    openInfo('화면 준비 중', '연결할 화면을 준비하고 있어요.');
  };
  const requestedWidth = Number(new URLSearchParams(location.search).get('width'));
  const scale = scaleForWidth(width);
  const touchPage = route.startsWith('touch');
  const appPage = touchPage || route.startsWith('home') || route.startsWith('around') || route.startsWith('my');
  const aroundPage = route.startsWith('around');
  const myPage = route.startsWith('my');
  const myOverlay = Boolean(MY_OVERLAY_PARENTS[route]) && route !== 'my-add-plant';
  const aroundOverlay = route === 'around-tool' || route === 'around-upload';
  const trim = realDevice && appPage ? STATUS_BAR_TRIM : 0;
  const fitOnboarding = realDevice && !appPage;
  const fit = fitOnboarding ? onboardingFit(width, stableHeight, scale) : null;
  const logicalHeight = appPage ? viewportHeight / scale + trim : ROUTES[route].height;
  const addingPlant = route === 'home-add-plant' || route === 'my-add-plant';
  const closePlant = () => navigate(route === 'my-add-plant' ? 'my' : homeBeforeAdd.current, { duration: 0, replace: true });
  const registerPlant = plant => {
    const id = globalThis.crypto?.randomUUID?.() || 'plant-' + Date.now();
    const plants = [...getMyPlants(draft), { ...plant, id, location: '거실 창가', duration: '이제 막 시작했어요', days: 0, newleafs: 0 }];
    updateDraft(myPlantPatch(plants, id));
    navigate(route === 'my-add-plant' ? 'my' : 'home', { duration: 350, replace: true });
  };
  const logout = () => { navigate('login', { duration: 350, replace: true }); showAppToast('로그아웃했어요.'); };
  const withdraw = () => {
    for (const key of ['saerock.onboarding', 'saerock.profile', 'saerock.my', 'saerock.around', 'saerock.touch', 'saerock.touch.back']) { try { sessionStorage.removeItem(key); } catch { /* Optional storage. */ } }
    setDraft({}); dispatchMy({ type: 'reset' }); dispatchAround({ type: 'reset' }); dispatchSound({ type: 'power', enabled: false });
    navigate('start', { duration: 350, replace: true }); showAppToast('이 기기의 기록을 초기화했어요.');
  };
  let content;
  if (route === 'start') content = h(StartScreen, { onStart: kind => navigate(kind === 'login' ? 'login' : 'signup', { duration: kind === 'google' ? 0 : 350 }) });
  else if (route === 'signup' || route === 'login') content = h(AuthScreen, { mode: route, navigate, openInfo, key: route });
  else if (route === 'profile') content = h(ProfileScreen, { onBack: () => navigate('signup', { duration: 400 }), onContinue: result => { updateDraft(result); navigate('plant', { duration: 400 }); } });
  else if (ROUTES[route].step) content = h(QuestionnaireScreen, { route, draft, updateDraft, navigate, key: route });
  else if (route === 'setup' || route === 'done') content = h(CompletionScreen, { route, draft, navigate, updateDraft, key: route });
  else if (route === 'searching' || route === 'paired') content = h(DeviceScreen, { route, key: route });
  else if (route === 'scan' || route === 'scanning' || route === 'scanned') content = h(ScanScreen, { route, navigate, askSkip: () => setModal({ type: 'skip' }), key: route });
  else if (route.startsWith('home-sound')) content = h(HomeSoundScreen, { route, navigate, soundState, dispatchSound });
  else if (touchPage) content = h(TouchTab, { route: ROUTES[route].path, draft, updateDraft, asset, Character: AnimatedCharacter, analysisBack: ROUTES[analysisReturn.current]?.path || '/touch', viewportHeight: logicalHeight, showToast: showAppToast, navigate: path => {
    const target = touchNavigationTarget(path);
    if (target) navigate(target, { duration: 0 });
    else showAppToast('전달된 Touch 파일에는 이 화면이 아직 포함되지 않았어요.');
  } });
  else if (aroundPage) content = h('div', { 'data-route': route }, h(AroundTab, { route, navigate, asset, state: aroundState, dispatch: dispatchAround, draft, showToast: showAppToast }));
  else if (myPage) content = h('div', { 'data-route': route }, h(MyTab, { route, navigate, asset, state: myState, dispatch: dispatchMy, draft, updateDraft, showToast: showAppToast }));
  else if (route === 'home-notifications') content = h(HomeNotifications, { draft, navigate, updateDraft, onNavigateNode });
  else if (route === 'home-empty' || (route === 'home' && Array.isArray(draft.plants) && !draft.plants.length) || (addingPlant && homeBeforeAdd.current === 'home-empty')) content = h(HomeEmpty, { navigate, logicalHeight });
  else content = h(HomeArrival, { draft, navigate, onNavigateNode, myState, onTag: openTag, route: addingPlant ? homeBeforeAdd.current : route });
  const framedContent = appPage && !touchPage ? h(AppViewport, { logicalHeight, fitContent: myPage && ['my', 'my-notifications', 'my-account'].includes(MY_OVERLAY_PARENTS[route] || route),
    header: h(AppHeader, { brand: myPage ? route === 'my' || route === 'my-add-plant' : aroundPage ? route === 'around' || aroundOverlay : !route.startsWith('home-sound') && route !== 'home-notifications', title: myPage ? MY_TITLES[route] : aroundPage ? route === 'around-scan' ? '우리집 스캔' : '미션 인증' : route === 'home-notifications' ? '알림' : '호흡 소리', asset, backLabel: myPage ? '이전 화면으로 돌아가기' : aroundPage ? 'Around로 돌아가기' : '홈으로 돌아가기', onBack: () => navigate(myPage ? ['my-device', 'my-pillow'].includes(route) ? myDeviceReturn.current : MY_BACK_ROUTES[route] || 'my' : aroundPage ? 'around' : 'home', { duration: 350 }) }),
    footer: h(AppFooter, { asset, activeTab: myPage ? 'my' : aroundPage ? 'around' : 'home', navigationAsset: myPage ? 'my-nav-shadow.svg' : aroundPage ? 'around-nav-shadow.svg' : 'home-nav-shadow.svg', availableTabs: ['home', 'touch', 'around', 'my'], onTabChange: tab => navigate(tab, { duration: 0 }) }),
  }, content) : content;
  useTrimBottomWhitespace(realDevice && appPage, route, scale);
  const hostHeight = fit ? stableHeight : (logicalHeight - trim) * scale;
  const canvasTransform = fit ? `translate(${fit.x}px, ${fit.y}px) scale(${fit.scale})` : trim ? `translateY(${-trim * scale}px) scale(${scale})` : `scale(${scale})`;
  return h('main', { className: 'device-host' + (appPage ? ' is-app-viewport' : '') + (fit ? ' is-fit-onboarding' : ''), ref: hostRef, style: { '--scale': scale, '--device-width': requestedWidth >= 320 && requestedWidth <= 430 ? `${requestedWidth}px` : '402px', height: hostHeight } },
    h('div', { className: 'design-canvas', style: { transform: canvasTransform, height: logicalHeight } },
      h('div', { inert: modal || addingPlant || aroundOverlay || myOverlay ? true : undefined }, framedContent),
      addingPlant ? h(HomePlantDialog, { logicalHeight, onClose: closePlant, onRegister: registerPlant }) : null,
      aroundOverlay ? h(AroundOverlay, { key: route, route, navigate, asset, state: aroundState, dispatch: dispatchAround, logicalHeight, Toast: AppToast }) : null,
      myOverlay ? h(MyOverlay, { key: route, route, logicalHeight, asset, draft, updateDraft, state: myState, dispatch: dispatchMy, navigate, Toast: AppToast, onLogout: logout, onWithdraw: withdraw }) : null,
      !addingPlant && !aroundOverlay && !myOverlay ? h('div', { className: 'app-toast-host', style: { height: logicalHeight } }, h(AppToast, { message: appToast, restartKey: appToastKey, onDismiss: () => setAppToast('') })) : null,
      modal ? h('div', { className: appPage ? 'home-info-modal-layer' : undefined, style: appPage ? { height: logicalHeight } : undefined }, h(Modal, { ...modal, onClose: closeModal, onSkip: () => { updateDraft({ scanSkipped: true }); navigate('done', { duration: 0 }); } })) : null));
}
if (typeof document !== 'undefined' && document.getElementById('root')) createRoot(document.getElementById('root')).render(h(App));
