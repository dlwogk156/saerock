export const INITIAL_AROUND = { tools: ['남향 큰 창', '가습기', '선풍기'], missionCompleted: false, photo: null, completedAt: null, scanCount: 1 };

export function validateAroundTool(name, tools) {
  const value = String(name || '').trim();
  if (!value) return '도구 이름을 입력해 주세요.';
  if (value.length > 24) return '도구 이름은 24자 이내로 입력해 주세요.';
  if (tools.some(tool => tool.trim().toLocaleLowerCase() === value.toLocaleLowerCase())) return '이미 추가한 도구예요.';
  return '';
}

export function aroundReducer(state, action) {
  if (action.type === 'reset') return { ...INITIAL_AROUND, tools: [...INITIAL_AROUND.tools] };
  if (action.type === 'add-tool') {
    if (validateAroundTool(action.name, state.tools)) return state;
    return { ...state, tools: [...state.tools, action.name.trim()] };
  }
  if (action.type === 'photo' && typeof action.photo === 'string' && /^data:image\/(png|jpeg|webp|gif|avif|heic|heif);base64,/i.test(action.photo)) return { ...state, photo: action.photo };
  if (action.type === 'complete' && state.photo && !state.missionCompleted) return { ...state, missionCompleted: true, completedAt: action.date };
  if (action.type === 'scan-complete') return { ...state, scanCount: state.scanCount + 1 };
  return state;
}

export function restoreAroundState(saved) {
  if (!saved || typeof saved !== 'object') return { ...INITIAL_AROUND, tools: [...INITIAL_AROUND.tools] };
  const tools = Array.isArray(saved.tools) ? [...new Set(saved.tools.filter(value => typeof value === 'string' && value.trim() && value.length <= 24).map(value => value.trim()))] : INITIAL_AROUND.tools;
  const photo = typeof saved.photo === 'string' && /^data:image\/(png|jpeg|webp|gif|avif|heic|heif);base64,/i.test(saved.photo) ? saved.photo : null;
  return { tools, photo, missionCompleted: Boolean(saved.missionCompleted && photo), completedAt: typeof saved.completedAt === 'string' && Number.isFinite(Date.parse(saved.completedAt)) ? saved.completedAt : null, scanCount: Number.isInteger(saved.scanCount) && saved.scanCount > 0 ? saved.scanCount : 1 };
}
