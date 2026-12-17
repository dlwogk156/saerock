// Presentation stage. Runs before the app module: on desktop or a full-width iPad it
// replaces #root with an iPhone 17 Pro frame whose screen is an iframe of this same page,
// so the app inside runs at its original 402×874 size without any change.
(function () {
  var script = document.currentScript;
  var version = script && script.src.indexOf('?') >= 0 ? script.src.slice(script.src.indexOf('?')) : '';
  if (window.self !== window.top || location.protocol === 'file:' || !window.matchMedia) return;
  // iPadOS can report a Macintosh user agent even though it is a touch device.
  var isIPad = /iPad/i.test(navigator.userAgent) || (/Macintosh/i.test(navigator.userAgent) && navigator.maxTouchPoints > 1);
  var DESKTOP = isIPad ? '(min-width: 640px)' : '(min-width: 960px) and (hover: hover) and (pointer: fine)';
  var media = matchMedia(DESKTOP);
  // On a real touch device the phone already shows its own status bar, island and home bar,
  // so the drawn ones from the design are hidden (space kept). The desktop frame keeps them.
  if (!media.matches && matchMedia('(pointer: coarse)').matches) document.documentElement.classList.add('is-real-device');
  media.addEventListener && media.addEventListener('change', function () { location.reload(); });
  if (!media.matches) return;

  var root = document.getElementById('root');
  if (root) root.remove();
  document.documentElement.classList.add('is-stage');
  var asset = function (name) { return './assets/' + name + version; };
  var appUrl = location.origin + location.pathname;

  var stage = document.createElement('main');
  stage.className = 'stage';
  stage.innerHTML =
    '<aside class="stage-side stage-left">' +
      '<img class="stage-logo" alt="새록" width="162" height="133" draggable="false">' +
      '<p class="stage-course">제품디자인스튜디오IV</p>' +
    '</aside>' +
    '<div class="stage-phone-box"><div class="stage-phone">' +
      '<iframe class="stage-screen" title="새록 앱 화면"></iframe>' +
      '<img class="stage-frame" alt="" aria-hidden="true" width="450" height="920" draggable="false">' +
    '</div></div>' +
    '<aside class="stage-side stage-right">' +
      '<div class="stage-qr" role="img" aria-label="휴대폰에서 열기 QR 코드"></div>' +
      '<p class="stage-qr-label">휴대폰으로 스캔해서 열기</p>' +
      '<p class="stage-url"></p>' +
    '</aside>';
  document.body.insertBefore(stage, document.body.firstChild);
  stage.querySelector('.stage-logo').src = asset('saerock-logo.svg');
  stage.querySelector('.stage-frame').src = asset('iphone-17-pro-frame.png');
  stage.querySelector('.stage-url').textContent = location.host + (location.pathname === '/' ? '' : location.pathname);

  var fit = function () {
    var scale = Math.min(1, (window.innerHeight - 48) / 920, (window.innerWidth - 80 - (isIPad ? 384 : 0)) / 450);
    document.documentElement.style.setProperty('--stage-scale', String(Math.max(0.4, scale)));
  };
  fit();
  window.addEventListener('resize', fit);

  // Keep the address bar and the in-frame screen on the same route.
  var frame = stage.querySelector('.stage-screen');
  frame.src = location.pathname + location.search + location.hash;
  frame.addEventListener('load', function () {
    var inner = frame.contentWindow;
    inner.addEventListener('hashchange', function () {
      if (location.hash !== inner.location.hash) history.replaceState(null, '', inner.location.hash || location.pathname);
    });
  });
  window.addEventListener('hashchange', function () {
    var inner = frame.contentWindow;
    if (inner && inner.location.hash !== location.hash) inner.location.hash = location.hash;
  });

  var qrBox = stage.querySelector('.stage-qr');
  var loader = document.createElement('script');
  loader.src = './vendor/qrcode.js' + version;
  loader.onload = function () {
    var qr = window.qrcode(0, 'M');
    qr.addData(appUrl);
    qr.make();
    qrBox.innerHTML = qr.createSvgTag({ cellSize: 4, margin: 0, scalable: true });
  };
  document.head.appendChild(loader);
})();
