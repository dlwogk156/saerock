"""Bind web selectors to measured Figma TEXT nodes; never round line boxes to integers.

scripts/typography/*.json are read-only Figma snapshots. Non-SUIT static labels
use outlined SVG exports, so they also work offline without substituting a font.
"""
from pathlib import Path
import json

ROOT = Path(__file__).resolve().parents[1]
DATA = ROOT / 'scripts/typography'

# selector | frame | exact original text
BINDINGS = r'''
.auth-button span|884-15345|구글 계정으로 시작하기
.auth-heading h1|884-15362|새록과 함께 시작해요
.auth-heading p|884-15362|이메일로 간단하게 가입할 수 있어요
.auth-field label|884-15362|이메일
.text-input|884-15362|example@email.com
.agreement-row span|884-15362|[필수] 서비스 이용약관 동의
.all-agreements span|884-15362|약관에 모두 동의해요
.terms-view|884-15362|보기
.primary-button|884-15362|가입하기
.auth-switch, .forgot-password|884-15386|비밀번호를 잊으셨나요?
.profile-heading h1|884-15402|식집사님께 궁금한 게 있어요
.profile-heading p|884-15402|알려주신 정보에 맞춰 돌봄 안내를 준비할게요
.field label, .field legend|884-15402|이름
.pill|884-16167|여성
.search-input input|884-15655|식물 종류를 검색해 보세요
.frequent-plants > p|884-16167|사진 변경
.level-card strong|884-16081|내 식물 · 디바이스
.level-card span|884-15362|이메일로 간단하게 가입할 수 있어요
.completion-copy h1|884-15566|모든 준비가 끝났어요!
.completion-copy p|884-15566|오래오래사라라와 숨을 맞춰볼까요?\n센서돌과 바디필로우가 곁에서 함께해요.
.start-now|884-15566|지금 시작하기 >
.setup-heading h1|1020-7166|디바이스를 연결해요
.setup-heading p|1020-7166|전원을 켜고 기다리세요
.device-pair-text h2|1020-7166|새록스톤
.device-pair-text p|1020-7166|찾는 중이에요…
.scan-later-button, .scan-progress > span|1020-7186|다음에 스캔하기
.day-badge|884-15576|D+221
.home-name h1|884-15576|오래오래사라라
.home-name p|884-15576|몬스테라
.home-add, .home-notification|884-15576|추가
.home-notification i|884-15576|1
.home-status-card h2|884-15576|새록스톤이 상태 변화를 감지했어요
.home-status-card p|884-15576|오래오래사라라에게 어떤 변화가 생겼을까요?
.home-device-card h2|884-15576|새록스톤
.home-device-card p|884-15576|연결됨
.home-entry h2|884-15576|필로우 사운드
.home-newleaf-hint p|884-15692|새순을 발견했군요! touch에서 일지를 열람해 보세요
.home-notification-section h1|884-15637|오늘
.home-notification-copy > span|884-15637|새순이 발견돼 새 일지가 열렸어요
.home-notification-copy time|884-15637|10분 전
.home-empty-card h1|884-15709|식물을 추가해주세요
.home-empty-card p|884-15709|식물과 디바이스를 등록하고 숨을 맞춰보세요
.home-plant-dialog h2|884-15655|새 식물 등록
.home-plant-dialog-top p|884-15655|함께할 식물을 하나 더 알려주세요
.home-plant-photo p|884-15655|사진 추가 (선택)
.home-plant-field|884-15655|식물 이름
.home-plant-field input|884-15655|이름을 지어 주세요
.home-plant-actions button|884-15655|등록하기
.sound-power|884-15614|호흡 소리 켜기
.sound-volume-top label|884-15614|소리 크기
.sound-volume-top > span|884-15614|60%
.available-sounds h1, .locked-sounds-heading h2|884-15614|바디필로우 호흡 소리
.sound-item-copy strong|884-15614|안정숨
.sound-item-copy > span, .sound-duration, .locked-sounds-heading > span|884-15614|편안한 순간 같이 숨쉬어요
.app-title-row p, .sound-header p|884-15614|호흡 소리
.around-summary h1|884-15857|우리집 도전과제
.around-summary p|884-15857|새록 스톤이 집 환경을 스캔하고\n도전과제를 생성했어요!
.around-summary-progress > span, .around-section-label|884-15857|열린 과제
.around-summary-progress strong|884-15857|2 / 8
.around-mission-description|884-15857|줄기가 길어 허리가 꺾이고 있어요. \n나무젓가락을 활용해 지지대를 만들어보세요.
.around-mission-primary|884-15857|도전 인증하기
.around-completed-label strong|884-15857|가습기 곁으로 옮기기
.around-completed-label > span|884-15857|10월 6일 열림
.around-reward > strong|884-15857|1
.around-reward > p|884-15857|도전과제 3개를 완료하면\n새로운 호흡 사운드가 열려요
.around-locked-item|884-15857|???
.around-scan-heading|884-15857|스캔하기
.around-house-heading h2|884-15857|우리집 스캔현황
.around-house-heading p|884-15857|플러스 버튼을 눌러 도구를 추가해보세요.
.around-map-bubble|884-15857|남향 큰 창
.around-rescan-button strong|884-15857|다시 스캔하기
.around-rescan-button > span > span|884-15857|집에 변화가 생겼나요? \n다시 스캔하고 재밌는 도전과제를 만나보세요.
.around-check-description h1|884-16048|사진을 확인하고 있어요
.around-check-description p|884-16048|AI가 미션을 실천했는지 살펴보는 중이에요
.around-check-stepper strong|884-16048|사진 업로드
.around-check-stepper li > span > span|884-16048|확인 중…
.around-completion-heading h1|884-16064|미션 완료!
.around-share-badge, .around-share-info > div|884-16064|도전과제 인증
.around-share-info h2|884-16064|나무 젓가락 지지대 만들기
.around-share-info > p|884-16064|오래오래사라라와 함께한 지 221일
.around-completion-actions button|884-16064|인증 공유하기
.around-photo-sheet h2|1002-6407|인증사진 올리기
.around-photo-sheet > button|1002-6407|사진 찍기
.around-photo-sheet > button.around-sheet-cancel|1002-6407|취소
.my-profile-copy strong|884-16081|다람님
.my-profile-copy > span|884-16081|새록과 함께한 지 221일
.my-section-heading h1|884-16081|내 식물 · 디바이스
.my-section-heading button|884-16081|추가
.my-plant-row-copy strong|884-16081|오래오래사라라
.my-plant-row-copy > span|884-16081|필레아페페 · 거실 창가
.my-list-row|884-16094|불편 신호 알림
.my-main-list .my-list-row > span:first-child|884-16081|알림 · 방해 금지
.my-row-value|884-16150|saerock@email.com
.my-label|884-16094|알림 받기
.my-limit-chips button|884-16094|3회
.my-profile-avatar-edit > button:last-of-type|884-16167|사진 변경
.my-field > span|884-16167|닉네임
.my-field > input, .my-field > select|884-16167|다람
.my-choices button|884-16167|여성
.my-soft-button|884-16167|저장하기
.my-day-badge|884-16201|D+221
.my-plant-summary-copy h1|884-16201|오래오래사라라
.my-plant-summary-copy > p|884-16201|필레아 페페 · 거실 창가
.my-stat-row|884-16201|식물 종류
.my-device-row-copy > strong|884-16201|센서돌
.my-device-row-copy > span|884-16201|연결됨 · 배터리 82%
.my-danger-link|884-16201|이 식물 삭제하기
.my-device-summary h1|884-16262|센서돌|884:16270
.my-device-connection-badge|884-16262|연결됨
.my-withdraw-notice h2|884-16322|탈퇴하기 전에 확인해 주세요
.my-withdraw-notice p|884-16322|성장일지, 새순 기록, 도전과제 기록이 모두 사라지고 다시 되돌릴 수 없어요.
.my-withdraw-agreement|884-16322|안내 내용을 모두 확인했어요
.my-withdraw-button|884-16322|탈퇴하기
.my-confirm-dialog h2|1057-19812|로그아웃할까요?
.my-confirm-dialog > p|1057-19812|다시 로그인하면 기록을 이어서 볼 수 있어요
.my-overlay-actions button|1057-19812|취소
.my-quiet-heading h2|884-16121|방해 금지 시간
.my-quiet-heading p|884-16121|이 시간에는 알림을 보내지 않아요
.my-time-wheel-wrap > span|884-16121|시작
.my-time-wheel button|884-16121|오후 11:00
.my-edit-plant-dialog h2|884-15655|새 식물 등록
.my-edit-photo-button|884-15655|사진 추가 (선택)
.touch-section-title|884-15729|새록필로우의 교감
.touch-tab|884-15729|대시보드
.touch-card-heading|884-15729|오래오래사라라의 \n현재 호흡 패턴
.touch-signal|884-15729|현재 교감 중
.touch-card-title|884-15729|물 준 횟수
.touch-water-value|884-15729|0
.touch-window-day b|884-15729|토
.touch-window-average|884-15729|평균 3시간
.touch-period-label, .touch-picker-heading h3|881-23587|11월 16일 ~ 11월 22일
.touch-period-segments button|881-23587|주간
.touch-pillow-message h3, .touch-card-title-row h3, .touch-month-stats h3, .touch-yearly-card h3|881-23587|새록필로우의 한 마디
.touch-speech|881-23587|호흡이 불안정한 날이 많아요.\n날씨가 추워졌기 때문일까요?
.touch-analysis-badge|881-23587|안정호흡
.touch-frequent-pattern > p|881-23587|이번주에는 안정호흡패턴을 많이 보였어요
.touch-sleep-total h3, .touch-comparison, .touch-year-legend|881-23587|평균 수면 시간
.touch-sleep-total > strong, .touch-stability-ring strong, .touch-discomfort-stat > strong|881-23587|7h 16m
.touch-journal-summary h1|884-15810|세번째 새순을 발견하셨군요!
.touch-journal-summary-date|884-15810|10월 21일 ~ 11월 6일
.touch-journal-caption|884-15810|새록스톤이 찍은 사진을 열어볼까요?
.touch-open-journal|884-15810|기록 열어보기
.touch-older-journal strong|884-15810|두번째 새순
.touch-older-journal button > span:not(.touch-journal-chevron)|884-15810|10월 21일
.touch-journal-detail-header h1|884-15831|세번째 새순
.touch-journal-detail-header button, .touch-journal-range, .touch-journal-collapse|884-15831|공유하기
.touch-journal-stats span, .touch-timeline time|884-15831|교감
.touch-journal-stats strong|884-15831|18회
.touch-timeline li > p|884-15831|세번째 새순 발견
.touch-day-badge|884-16357|D+221
.touch-day-navigation p|884-16357|2026년 11월 26일
.touch-day-speech > p|884-16357|새록스톤의 질문
.touch-day-speech > h2|884-16357|오늘은 오래오래사라라의\n잎 무늬는 어땠나요?
.touch-day-memo textarea|884-16357|잎의 변화를 관찰해보았나요?
.touch-save-record|884-16357|저장하기
.touch-condition-options button|884-16357|양호해요
.touch-calendar-month h3, .touch-selected-day h3|884-16357|2026년 11월
.touch-calendar-weekday|884-16357|일
.touch-calendar-grid button|884-16357|1
.touch-selected-day p|884-16357|기록이 있는 날짜를 눌러 확인해 보세요
.touch-period-dialog h2|884-15779|월 선택
.touch-picker-subtitle|884-15779|2026년 10월
.touch-month-options button|884-15779|1월
.touch-month-options .is-selected|884-15779|10월
.touch-picker-actions > button, .touch-picker-actions > a|884-15779|적용하기
.touch-week-options button|997-5249|11월 2일 ~ 11월 8일
.touch-week-options span, .touch-picker-selection|997-5249|선택한 주: 11월 16일 ~ 11월 22일
.touch-year-month|881-23617|1월
'''


def rows(frame):
    data = json.loads((DATA / (frame + '.json')).read_text())
    if 'rows' in data:
        return data['rows']
    return [[r['id'], r['text'], r['font'], r['size'], r['weight'], r['line'], r['spacing']] for r in data['texts'] if 'font' in r]


def css_values(row):
    _, _, font, size, weight, line, spacing = row
    if not font or weight is None:
        raise ValueError('Mixed font requires an explicit range binding: ' + row[0])
    # Figma serializes 140% as 139.9999976158142. Remove serialization noise only.
    line_px = round(size * line['value'] / 100, 6) if line['unit'] == 'PERCENT' else line['value']
    spacing_px = round(size * spacing['value'] / 100, 6) if spacing['unit'] == 'PERCENT' else spacing['value']
    family = 'SUIT' if font['family'] == 'SUIT Variable' else font['family']
    return {'font-family': "'%s', sans-serif" % family, 'font-size': '%gpx' % size,
            'font-weight': str(weight), 'line-height': '%gpx' % line_px, 'letter-spacing': '%gpx' % spacing_px}


def generate():
    css = ['/* Generated from scripts/typography/*.json by generate_typography.py. */',
           'html { -webkit-text-size-adjust: 100%; text-size-adjust: 100%; }']
    contract = []
    for binding in BINDINGS.strip().splitlines():
        selector, frame, text, *node = binding.split('|')
        text = text.replace('\\n', '\n')
        candidates = [r for r in rows(frame) if r[1] == text and (not node or r[0] == node[0])]
        if not candidates:
            raise ValueError('Missing original text: ' + frame + ' ' + repr(text))
        values = css_values(candidates[0])
        assert all(css_values(r) == values for r in candidates), ('Ambiguous typography', binding)
        css.append('/* Figma %s · %s */\n%s { %s }' % (frame.replace('-', ':'), candidates[0][0], selector, ' '.join('%s: %s;' % v for v in values.items())))
        contract.append({'selector': selector, 'frame': frame.replace('-', ':'), 'node': candidates[0][0], 'text': text, 'css': values})
    css.append('''
/* Exact outlined Figma labels: Noto Sans KR Bold and Gothic A1 Bold.
   Keep their line boxes at the source dimensions; no fallback font is involved. */
.figma-type-label { display: inline-block; vertical-align: top; flex: none; }
.around-mission-heading { font-size: 0; }
.around-mission-heading p, .around-mission-heading h2, .around-mission-back h3 { display: flex; align-items: center; justify-content: center; }
.around-mission-front .around-mission-heading h2 { background: none; -webkit-text-fill-color: initial; }
.home-empty-add, .scan-start-button { display: flex; align-items: center; justify-content: center; }
''')
    (ROOT / 'src/typography.css').write_text('\n'.join(css) + '\n')
    (DATA / 'web-contract.json').write_text(json.dumps(contract, ensure_ascii=False, indent=2) + '\n')
    return contract


if __name__ == '__main__':
    print('Generated %s exact typography bindings' % len(generate()))
