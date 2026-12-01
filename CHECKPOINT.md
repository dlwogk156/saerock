# 새록 Touch 체크포인트 · 2026-12-01

이 파일부터 읽고 현재 코드를 이어서 작업하세요. 사용자는 토큰 한계 전에 저장·사이트 업로드하고 다음날 이어서 작업하기를 요청했습니다. 자동 재개 예약은 만들지 않았습니다.

## 현재 구현
- 기존 온보딩·홈·Around·My 유지. 전달받은 Touch 대시보드와 영상·물결·GNB 통합.
- `/touch/weekly`, `/touch/monthly`: Figma 원본 캐릭터·파형·수면 그래프, 분석 카드, 기간 전환.
- `/touch/weekly/select`, `/touch/monthly/select`: 주·월 선택 시트, 적용·취소·이전/다음 기간. 모든 선택 기간에 날짜 기반 공통 시연 데이터 제공. 주간·월간·연간 모두 같은 일별 더미 데이터를 집계하는 SVG 차트 표시.
- `/touch/journal`, `/touch/journal/3`: 새순 요약·원본 사진·통계·타임라인·접기. 지난 두 기록은 추가 사진이 없다는 내용으로 펼쳐짐.
- `/touch/journal/3/share`: 공유·사진 저장·취소. 네이티브 공유는 사용자 버튼 조작 시 호출.
- `/touch/calendar`: 날짜 이동, 메모·컨디션 각각 저장, 월 이동, 날짜별 기록 조회. 매월 공통 관찰 기록과 컨디션을 제공하고 개인 입력을 필드별로 덮어 표시. 입력 중인 메모도 drafts에 자동 임시 보관. `sessionStorage.saerock.touch`를 사용하며 새로고침 후 복원. 서버나 센서 연결은 없음.
- 홈 필로우 패턴/상태 카드 → Touch 주간 분석, 새순 알림 → 새순일지, Touch 사운드 → 홈 사운드, 네 탭 GNB 왕복.

## 주요 코드
- `src/tabs/touch.js`: 공통 뷰포트·라우팅·세션 상태·오버레이.
- `src/tabs/touch-pages.js`: 분석·일지·달력·시트.
- `src/tabs/touch-flow.js`: 날짜·기간·저장 상태 순수 함수.
- `src/tabs/touch-assets.js`, `public/assets/touch/`: Figma 원본 아트와 내보내기 영역. 사진은 original JSX의 base64를 그대로 분리.
- `scripts/generate_typography.py`, `scripts/typography/`: 원본 글자 속성과 CSS 연결. 빌드가 자동 재생성하며 정수 반올림 금지.
- `scripts/build.py`: dist와 모든 단일 HTML을 함께 생성. Touch 모듈은 IIFE로 묶어 h/hooks 이름 충돌을 방지. 영상·마스크·폰트도 HTML에 포함.

## 검증
- 자동 검사 96개 통과: 기존 회귀 검사, 모든 Touch 경로, 공유 레이아웃 중복, 기간·윤년·월 경계, 메모와 컨디션의 독립 저장, 원본 자산과 단일 HTML 포함.
- 로컬 브라우저에서 402px·375px 화면, 주·월 선택 적용/빈 상태, 새순 상세·공유창, 메모 저장·컨디션 저장·새로고침 복원·달력 조회 확인. 콘솔 오류 없음.
- 단일 HTML에서도 월 선택과 빈 상태 이동, 이미지 로딩을 확인. 앞선 검수에서 포함된 MP4 재생도 확인.

## 이번 재개에서 완료
- 연간 그래프를 원본 800×184 영역으로 복원하여 12개월을 가로 스와이프/방향키로 조회. 원본 곡선과 월별 좌표를 보존.
- 월간 주황 구체의 원본 4단계 모션(6.44초)과 새순일지 캐릭터의 원본 레이어 모션(4.82초)을 연결. 동작 줄이기 설정 지원.
- 주간·월간 분석 및 새순일지 카드의 원본 그라데이션, 맥박 아이콘, 간격을 반영.
- 원본에는 현재 파형 모션이 없었으며 후속 사용자 요청에 따라 6초 주기의 진폭·하이라이트·추적점 애니메이션을 구현. 원본 정적 SVG 파일은 보관.
- 축소 캔버스에서 포커스로 헤더/GNB 전체가 밀리는 문제를 overflow:clip으로 수정. 375×470 검수에서 메모 입력 포커스와 가림 없는 영역 확인.
- 배포 JS·CSS·자산의 내용 해시를 동일하게 붙여 이전 캐시와 새 화면이 섞이지 않도록 빌드 수정. 단일 HTML은 기존처럼 모든 자산을 포함.

## 남은 검수
1. iPhone/Android 실기기에서 네이티브 공유·사진 다운로드와 키보드가 열린 메모 입력 확인. 작은 브라우저 뷰포트 검수는 완료했으나 실제 OS 키보드 검수는 아님.
2. 사용자가 요청하면 Vercel에 dist 배포. 현재 소스와 dist는 보존되며, 사이트 주소만으로 소스 작업을 대체하지 말 것.

## 저장·배포 위치
- 원본 작업 폴더: `/Users/lilshw/Documents/Codex/2026-12-01/new-chat/work/saerock-react`
- 사이트 체크아웃: `/Users/lilshw/Documents/Codex/2026-12-01/new-chat/work/saerock-site-preview`
- 사이트 ID: `appgprj_6b0dc09294dc8191af0202092f18e3ad`
- 주소: https://saerock-pds-review-20261201.aridwalrus3.chatgpt.site/#/touch
- 기존 사이트의 최신 조회 결과 공개 범위는 public. 범위 변경 없이 같은 사이트에 배포.
- 프로젝트 ZIP: `outputs/saerock-react-repair.zip` (같은 파일의 버전 이력 유지)
- 단일 HTML: `outputs/saerock-touch-preview.html`

## 재개 명령
`python3 scripts/build.py`

`node --test tests/onboarding.test.mjs tests/around.test.mjs tests/my.test.mjs tests/typography.test.mjs tests/touch.test.mjs`

필요하면 node 절대경로 `/Applications/ChatGPT.app/Contents/Resources/cua_node/bin/node` 사용.

## 직전 반영 결과 (버전 4)
- 사이트 버전 4 배포 성공. 커밋 `f56a02a996c5e5857fce2c9fbb276b078c2046f2`.
- 배포 자산 리비전 `c643f2193ebfb8b3`.
- 소스·dist·단일 HTML·원본 JSX·검사·인수인계를 전체 프로젝트 ZIP에 함께 보관.

## 배포 전 최종 수정
- `src/tabs/touch-condition.js`: 둥근 삼각형 노브, 텍스트/노브 좌우 드래그 연동, 120도 정착, 탭·키보드·동작 줄이기 지원.
- `src/tabs/touch-demo.js`: 방문자·시간·난수에 의존하지 않는 월간 관찰 기록과 주간·월간 호흡 데이터. 개인 입력은 공통 예시 원본을 바꾸지 않음.
- `src/tabs/touch-cache.js`: 200ms 쓰기 통합, 이탈 시 flush. 입력 중인 메모는 날짜별 drafts, 저장 확정 메모는 entries로 분리.
- 자동 검사 96개 통과. 375px 브라우저에서 실제 드래그, 탭 선택, 컨디션 저장, 타 탭 이동·새로고침 후 임시 일지 복원, 10월/11월 아카이브, 기본 외 주·월 분석 확인. 375×470에서 입력란 가림 없음. 콘솔 오류 없음.
- 전체 dist와 단일 HTML 빌드. 속도 검토·배포 방법은 DEPLOYMENT_REVIEW.md에 기록.

## 이번 최종 배포
- 사이트 버전 5 배포 성공. 커밋 `fbeda0a8256330ad5900e427c7b530c01c2f153a`.
- 자산 리비전 `8155c6813ed923ae`. URL: https://saerock-pds-review-20261201.aridwalrus3.chatgpt.site/?v=8155c6813ed923ae#/touch/calendar

## 마지막 요청 6항목 반영
1. My 메인: 최소 874px 강제 높이 해제, height/max-height 100%, 페이지 스크롤 방지. 식물 목록은 남은 공간 안에서 축소.
2. My 알림·방해 금지 / 계정: 같은 고정 뷰포트 적용. 방해 금지 시간 휠은 자체 스크롤 유지. 프로필·식물 상세 등 요청하지 않은 페이지는 기존 스크롤 유지.
3. 홈 필로우 패턴 → 분석 진입 출처를 세션에 기억. 주/월 전환·선택창·새로고침 이후에도 홈으로 돌아감. Touch에서 들어가면 Touch로 돌아감.
4. 분석에 연도+월 표시 및 연도 선택 추가. 오늘기록 아카이브 제목에서도 연도/월 선택 가능. 2024년 2월 29일 달력 확인.
5. 주간·월간·연간 그래프를 모두 일별 공통 더미 데이터로 렌더링. 같은 날짜의 값은 주간/월간에서 일치. 월/연도별 수면·휴식·안정도와 곡선이 달라짐. 요약 수치는 같은 데이터에서 집계.
6. 현재 호흡 패턴의 진폭·하이라이트·추적점을 6초 주기로 애니메이션. 동작 줄이기 설정 지원.

자동 검사 96개 통과. 375×667에서 My 세 화면의 scrollHeight=clientHeight, overflow clip, 하단 항목이 GNB 위에 노출됨을 확인. 방해 금지 시간 휠 열기·취소, 분석 출처별 복귀, 연도/월 선택 취소·적용, 변경된 연간 그래프, 분석 새로고침 후 홈 복귀, 아카이브 윤년 선택 및 실제 파형 움직임을 브라우저로 검수. 콘솔 오류 없음.

## 최종 배포 버전 6
- 6항목 수정 반영, 사이트 배포 성공. 커밋 `34e8c3ff3343702b1da06dd1206936102b4f586b`.
- 자산 리비전 `6e7609b9b3edcf61`. 확인 주소: https://saerock-pds-review-20261201.aridwalrus3.chatgpt.site/?v=6e7609b9b3edcf61#/home
