import React from '../vendor/react.mjs';

const h = React.createElement;
const scanLimit = 3;

export function RoomScan({ onComplete, onCancel }) {
  const video = React.useRef(null);
  const stream = React.useRef(null);
  const request = React.useRef(0);
  const [status, setStatus] = React.useState('idle');
  const [error, setError] = React.useState('');
  const [frames, setFrames] = React.useState([]);
  const stop = () => {
    request.current += 1;
    stream.current?.getTracks().forEach(track => track.stop());
    stream.current = null;
    if (video.current) video.current.srcObject = null;
  };
  React.useEffect(() => {
    const closeCamera = () => {
      stop();
      setStatus('idle');
    };
    window.addEventListener('pagehide', closeCamera);
    return () => {
      window.removeEventListener('pagehide', closeCamera);
      stop();
    };
  }, []);

  const start = async () => {
    setError('');
    setStatus('requesting');
    const current = ++request.current;
    try {
      if (!navigator.mediaDevices?.getUserMedia) throw new Error('unsupported');
      const camera = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: { ideal: 'environment' } },
        audio: false,
      });
      if (request.current !== current) {
        camera.getTracks().forEach(track => track.stop());
        return;
      }
      stream.current = camera;
      video.current.srcObject = camera;
      setStatus('opening');
      await video.current.play();
      if (request.current === current) setStatus('ready');
    } catch (cause) {
      if (request.current !== current) return;
      stop();
      setStatus('idle');
      if (cause.name === 'NotAllowedError') setError('카메라 권한이 필요해요. 브라우저 설정에서 허용하고 다시 시도해 주세요.');
      else setError('카메라를 열 수 없어요. 카메라 연결과 브라우저 설정을 확인해 주세요.');
    }
  };

  const capture = () => {
    const preview = video.current;
    if (preview.readyState < 2 || !preview.videoWidth) return;
    const frame = document.createElement('canvas');
    frame.width = 144;
    frame.height = Math.max(1, Math.round(frame.width * preview.videoHeight / preview.videoWidth));
    const context = frame.getContext('2d');
    context.drawImage(preview, 0, 0, frame.width, frame.height);
    const next = [...frames, frame.toDataURL('image/jpeg', 0.8)];
    setFrames(next);
    if (next.length === scanLimit) {
      stop();
      setStatus('captured');
    }
  };

  return h('div', { className: 'room-scan' },
    h('div', { className: 'room-scan-preview', hidden: status !== 'ready' && status !== 'opening' },
      h('video', { ref: video, autoPlay: true, muted: true, playsInline: true, 'aria-label': '후면 카메라 미리보기' }),
      h('span', { className: 'room-scan-guide', 'aria-hidden': true })),
    h('p', { role: 'status', className: 'room-scan-status' },
      status === 'requesting' ? '카메라 권한을 기다리고 있어요…'
        : status === 'opening' ? '카메라를 열고 있어요…'
        : status === 'ready' ? '방을 천천히 둘러보며 서로 다른 방향을 담아주세요.'
        : status === 'captured' ? '세 방향을 모두 담았어요.' : '방 스캔을 시작하려면 카메라를 열어주세요.'),
    error ? h('p', { role: 'alert', className: 'room-scan-error' }, error) : null,
    frames.length ? h('ol', { className: 'room-scan-frames', 'aria-label': '담은 장면' },
      ...frames.map((frame, index) => h('li', { key: index }, h('img', { src: frame, alt: (index + 1) + '번째 장면' })))) : null,
    status === 'ready'
      ? h('button', { type: 'button', className: 'scan-start-button', onClick: capture }, '장면 담기 (' + frames.length + '/' + scanLimit + ')')
      : status === 'captured'
        ? h('button', { type: 'button', className: 'scan-start-button', onClick: onComplete }, '스캔 완료하기')
        : h('button', { type: 'button', className: 'scan-start-button', onClick: start, disabled: status === 'requesting' || status === 'opening' }, '카메라 열기'),
    h('button', { type: 'button', className: 'scan-later-button', onClick: onCancel }, '스캔 취소'));
}
