# touch 탭 통합 메모 (1차: 상호작용 대시보드)

## 최신 체크포인트: Touch 후속 구현
대시보드에 이어 주간·월간 분석, 주·월 선택, 새순일지와 상세·공유창, 오늘기록·달력까지 구현했습니다. 오늘기록은 `saerock.touch` 세션 저장을 사용합니다. 원본 Figma 캐릭터·그래프·사진을 재사용하고, 홈의 목적지 노드도 실제 Touch 경로로 연결됩니다. 자동 검사 96개와 브라우저 기능 검수가 통과했습니다. 12개월 가로 그래프, 원본 구체·캐릭터 모션, 원본 그라데이션, 작은 뷰포트의 메모 포커스 가림 수정도 완료했습니다. 둥근 삼각형 노브·텍스트 드래그 연동, 전 기간 공통 시연 데이터와 월간 아카이브, 입력 중인 일지의 임시 복원까지 반영했습니다. 남은 실기기 검수와 저장 위치는 CHECKPOINT.md에 기록합니다. 아래 초기 메모의 ‘예정’ 항목은 최신 구현 상태가 아닙니다.

## 초기 대시보드 통합 당시 기록 (현재 상태는 위 체크포인트 참고)
- 전달된 대시보드 `/touch`를 기존 루트와 네 탭 GNB에 연결했습니다.
- Touch 사운드 카드는 `/home/sound`로 이동합니다.
- 이 ZIP에서 예정으로 표시된 주간·월간 분석·새순일지·오늘기록은 구현하지 않았습니다. 해당 메뉴는 현재 화면에서 안내합니다.
- Touch의 자체 AppViewport를 사용하여 헤더와 푸터를 중복하지 않습니다. 다른 탭의 기존 GNB 위치는 유지하고, Touch GNB 배경도 기존 요청대로 0.9 불투명도를 적용했습니다.
- 단일 `saerock-touch-preview.html` 안에 영상·마스크·폰트·이미지를 포함합니다. 별도 서버나 사이트 배포 없이 브라우저에서 열 수 있습니다. `dist/`도 동일한 네 탭 구현을 포함합니다.
- 로컬 브라우저에서 단일 HTML 영상 재생과 홈 이동, 375px 레이아웃과 글자 속성을 확인했습니다. 자동 검사 77개 통과.

아래는 전달받은 원본 작성 메모입니다.

## 작성 파일
- src/tabs/touch.js — `export function TouchTab({ route, navigate, draft, updateDraft, asset, viewportHeight })`
- src/tabs/touch.css
- public/assets/touch/ — touch-nav-shadow.svg(touch 활성 GNB, 397×136 캔버스·그림자 여백 동일), breath.mp4(호흡 영상 720px), breath-poster.webp, breath-mask.svg, arrow-right-white.svg, signal-dot.svg, wave-back.svg, wave-front.svg

## 경로 ↔ Figma
- /touch → 884:15729 touch / 상호작용 대시보드 (구현·브라우저 검수 완료)
- (예정) /touch/weekly 881:23587, /touch/monthly 881:23617, 주 선택 997:5249·월 선택 884:15779 팝업, /touch/journal 884:15810, /touch/journal/3 884:15831(+공유 오버레이), /touch/calendar 884:16357

## 공통 파일에 필요한 변경
1. index.html: `<link rel="stylesheet" href="./src/tabs/touch.css" />` 추가
2. App.js
   - `/touch...` 경로에서는 TouchTab을 AppViewport로 다시 감싸지 말 것. TouchTab이 AppViewport·AppHeader(brand)·고정 TAB·AppFooter(activeTab 'touch', navigationAsset 'touch/touch-nav-shadow.svg')를 직접 렌더합니다.
   - `viewportHeight`에 홈과 같은 논리 높이(`window 높이 / scale`)를 전달
   - navigate(path) 경로 대응: '/home' → home, '/home/sound' → home-sound, '/around', '/my', '/touch/...'
   - appPage 판정(`route.startsWith('home')`)에 touch 포함 필요
3. scripts/build.py (단일 HTML)
   - public/assets를 하위 폴더까지 재귀 처리하고 키를 'touch/파일명' 형태로 넣어야 함
   - mime에 .mp4(video/mp4)·.webp(image/webp) 추가
   - touch.css의 `url('../../assets/touch/breath-mask.svg')`도 data URL로 치환
   - dist 빌드(copytree)는 하위 폴더를 그대로 복사하므로 변경 불필요
4. 공통 GNB 위치: AppFooter의 GNB는 화면 아래에서 118px 위에 놓이지만, Figma는 home(931/1041)·touch(1056/1166) 모두 110px입니다. 8px 차이 — `.app-gnb { top: 32px }` 등으로 공통 수정 권장(이번 작업에서는 수정하지 않음)

## 사용하는 공통 데이터
- draft.plantName (없으면 '오래오래사라라'), draft.name (없으면 '다람')
- updateDraft는 아직 사용하지 않음

## 시연 처리(실제 연동 아님)
- 호흡 영상: 제공된 호흡1.mp4를 반복 재생(센서 데이터와 무관)
- '현재 교감 중', 물 준 횟수 0→4 애니메이션, 창문 개방 시간 막대·평균 3시간: Figma 예시 값

## Figma 연결 중 확인 필요
- touch 화면들의 GNB 'my'가 my / 메인이 아니라 my / 계정으로 연결되어 있음 → 코드에서는 '/my'로 요청
