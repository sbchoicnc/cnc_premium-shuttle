/* 프리미엄관 셔틀·강의실 위치 안내 — PWA Service Worker
 * 만든 날: 2026-12-17
 *
 * 전략: 네트워크 우선(Network-first)
 *   - 항상 서버에서 최신 파일을 먼저 받아 화면에 넘긴다. → 고친 내용이 바로 보인다.
 *   - 받은 응답은 캐시에 복사해 두었다가, 인터넷이 끊겼을 때만 그 캐시를 쓴다.
 *   - 주소 뒤에 붙는 캐시 방지용 `?t=…`·`?v=…` 값은 무시하고 파일 경로 하나로만 저장한다.
 *     (그대로 두면 새로고침할 때마다 같은 파일이 다른 주소로 쌓여 캐시가 끝없이 늘어난다.)
 *
 * 주의: 이 파일은 웹 URL(GitHub Pages) 전용이다. 피클 미니앱은 페이지 안에 데이터를 넣어
 *       따로 만들므로 여기서 다루지 않는다.
 */

var CACHE = 'cnc-shuttle-v20261224-04';   // 내용이 바뀌면 이 이름을 올리면 옛 캐시가 지워진다
// 2026-12-18: driver.html 문자 보내기(sms: 링크) — 번호가 빈 경우 'sms:?&body='(안드로이드·아이폰), 문자 앱이
//             안 열리면 문구 자동 복사+안내 띠, 받는 번호 상태 줄을 넣었으므로 캐시 이름을 한 단계 올렸다.
// 2026-12-18: admin.html 기사님 문자에 하원 셔틀 탑승 위치를 넣었으므로 캐시 이름을 한 단계 올렸다.
// 2026-12-18: index.html 을 건물 알파벳 표기 이전 상태로 되돌리고, 카카오맵 핀 안 글자를
//             건물명(양지빌딩·광장3차·우성어펠·맥캠퍼스)으로 새로 그렸으므로 캐시 이름을 한 단계 더 올렸다.
// 2026-12-19: index.html·campus.html 의 '🧭 건물별 카카오맵 바로 보기' 배지를 a·b·c·d 원형에서
//             1관·2,3관·4,5,6관·7관 알약 배지로 바꿨으므로 캐시 이름을 20261219-1 로 올렸다.
// 2026-12-19: 지도 위 4개 건물 핀 직접 클릭(카카오맵 연결)·핀 위 관명 알약 배지·하단 링크 영역 삭제로
//             kakaomap-cnc.jpg·index.html·campus.html 이 바뀌었으므로 캐시 이름을 20261219-2 로 올렸다.
// 2026-12-19: 강사 노유경(6관 208호) 정식 추가(70→71명)로 campus.html·index.html·admin.html 이 바뀌었으므로 캐시 이름을 20261219-3 으로 올렸다.
// 2026-12-19: 카카오맵 4개 핀 직접 클릭·핀 위 관명 알약 배지·manual 바 스타일 핀(kakaomap-cnc.jpg) 배포를 -3 다음에 올리므로 캐시 이름을 20261219-4 로 올렸다.
// 2026-12-19: 카카오맵 핀·관명 배지 글씨를 고대비로 다시 그림(배지 원색 바탕·흰 글자 26px, 핀 흰 바탕·진한 건물명)
//             — kakaomap-cnc.jpg·campus-og.jpg·og-image.jpg·index.html·campus.html 이 바뀌었으므로 캐시 이름을 20261219-5 로 올렸다.
// 2026-12-19: 카카오맵 지도 위 1구역·2구역 셔틀(버스+배지)을 직접 누르면 깜빡임(.kmap-zone-hotspot <button>)이
//             켜지도록 index.html·campus.html 이 바뀌었으므로 캐시 이름을 20261219-6 으로 올렸다.
// 2026-12-19: 카카오맵 핀·관명 배지를 엷고 간결하게 다시 그림(아주 엷은 파스텔 바탕·얇은 2px 테두리·외곽선 없는 Regular 글씨)
//             — kakaomap-cnc.jpg·campus-og.jpg·og-image.jpg·index.html·campus.html 이 바뀌었으므로 캐시 이름을 20261219-7 로 올렸다.
// 2026-12-19: 1구역(25인승 노란 버스 2대)·2구역(45인승 노란 버스 3대) 로드뷰 현장 사진 zone1-buses.jpg·zone2-buses.jpg 추가와
//             1·2구역 클릭 시 승하차 위치 사진 팝업(.z1p-backdrop) — index.html·campus.html 이 바뀌었으므로 캐시 이름을 20261219-8 로 올렸다.
// 2026-12-19: 1구역 명칭을 '현대파리지앙'으로 교체(지도 라벨·구역 버튼·설명·관리자 1구역 판별·A4 인쇄 PDF)
//             — index.html·campus.html·admin.html 이 바뀌었으므로 캐시 이름을 20261219-9 로 올렸다.
// 2026-12-19: 2구역 승하차 위치 팝업에 두 번째 현장 사진 zone2-buses-2.jpg 를 세로로 나란히 추가하고
//             팝업 대화 상자(.z1p-dialog)에 max-height·overflow-y:auto 스크롤을 넣었으므로(index.html·campus.html,
//             사진 zone2-buses-2.jpg 추가) 캐시 이름을 20261219-11 로 올렸다.
// 2026-12-19: 2구역 두 번째 현장 사진(zone2-buses-2.jpg)을 횡단보도 지나 수협 앞 먼 쪽 차도 가장자리 1차선 정차로
//             다시 만들어(횡단보도 완전히 비움) 교체했으므로 캐시 이름을 20261219-12 로 올렸다.
// 2026-12-19: 2구역 두 번째 사진(zone2-buses-2.jpg)을 버스 3대를 횡단보도에서 더 앞(왼쪽)으로 빼
// 횡단보도와 맨 뒤 버스 사이 빈 도로가 넉넉히 보이도록 다시 편집해 교체했으므로 캐시 이름을 20261219-13 으로 올렸다.
// 2026-12-19: 1·2구역 현장 사진 3장 노면에 '일방통행' 글자와 두꺼운 진행 화살표를
//             도색으로 넣어(zone1-buses.jpg·zone2-buses.jpg·zone2-buses-2.jpg) 교체했으므로
//             캐시 이름을 20261219-14 로 올렸다.
// 2026-12-19: data.json 공지사항에 '[안내] 염창동 6:15 등원 셔틀 안내 (고등관 하이씨앤씨 셔틀 탑승 주의)'를
//             추가(리뉴얼·기본 공지 아래, P호 공지 위)했으므로 캐시 이름을 20261219-15 로 올렸다.
// 2026-12-19: admin.html 학부모 문자(3번 카드)에서 등원 6:15 + D-1호·M-2호를 고르면 맨 아래에
//             염창동 6:15 등원 셔틀 [안내] 블록이 자동으로 붙도록 바꿨으므로 캐시 이름을 20261219-16 으로 올렸다.
// 2026-12-19: index.html 공지사항 팝업 본문의 핵심 문구에 세 가지 톤의 강조 색을 입혔으므로
//             (주의·금지=빨간 하이라이트, 시간·셔틀·수치=네이비, 기관=틸) 캐시 이름을 20261219-17 로 올렸다.
// 2026-12-19: 2구역 두 번째 사진(zone2-buses-2.jpg)의 '일방통행' 표시를 횡단보도 건너편(지나서) 도로로 옮기고
//             화살표 방향을 도로 차선 방향(왼쪽 위 소실점)에 맞춰 다시 그려 교체했으므로(index.html·campus.html 포함)
//             캐시 이름을 20261219-18 로 올렸다.
// 2026-12-19: 상단 배너 맨 윗줄에 현재 시간 디지털(LED) 시계(서울 시간 HH:MM:SS · 1초마다 갱신)를 넣고
//             '이용 매뉴얼' 문구를 '메뉴얼'로 바꿨으므로(index.html·campus.html) 캐시 이름을 20261219-19 로 올렸다.
// 2026-12-19: admin.html 반명 칸에 반명·강사·강의실(건물·층) 찾기 목록(CLASS_ROOMS 1,169개 반)을 붙였으므로
//             캐시 이름을 20261219-20 으로 올렸다.
// 2026-12-20: campus.html·미니앱(dae49251)에서 '🚌 셔틀 등하원 구역 찾기' 카드를 카카오맵 아래·
//             '건물 클릭하면 강사 배치도가 팝업으로 열립니다.' 안내 띠 바로 위로 옮겼으므로
//             캐시 이름을 20261220-01 로 올렸다.
// 2026-12-20: index.html·미니앱(ee8b0627)에도 '🚌 셔틀 등하원 구역 찾기' 카드를 카카오맵 아래·
//             '건물 클릭하면 강사 배치도가 팝업으로 열립니다.' 안내 띠 바로 위에 추가했으므로
//             캐시 이름을 20261220-02 로 올렸다.
// 2026-12-20: campus.html·index.html 의 '🚌 셔틀 등하원 구역 찾기' 제목 오른쪽 '기호 선택' 자리를
//             '변동 사항이 발생할 수도 있습니다.' 안내 문구로 바꾸고 작은 휴대폰에서도 한 줄로 들어가게
//             정리했으므로 캐시 이름을 20261220-03 으로 올렸다.
// 2026-12-20: '🚌 셔틀 등하원 구역 찾기'에 초등 K호(4시)·Q호(4시)·A-2호(6:25)·H-1호(4시)를 1구역으로
//             추가하고, 중등 K호·Q호(2구역)와 초등 H-1호(2구역) 결과에 안내를 붙였으며, 1·2구역 셔틀 목록·
//             인쇄 알약·배치도 구역 상자 글씨·셔틀 상세 승하차 칸을 맞췄으므로(index.html·campus.html)
//             캐시 이름을 20261220-04 로 올렸다.
// 2026-12-20: 1구역 셔틀 표기를 K호(4:00등원)·Q호(4:00등원/6:25하원)·A-2호(6:25등원)·H-1호(4:00등원)로
//             통일하고(찾기 칩·구역 목록·인쇄 알약), '🚌 셔틀 등하원 구역 찾기' 오른쪽 안내 문구를
//             '등·하원 위치가 셔틀별 변동이 있어요. 확인 要'로 바꾸면서 375px 한 줄에 들어가게
//             폰트 크기·자간을 맞췄으므로(index.html·campus.html) 캐시 이름을 20261220-05 로 올렸다.
// 2026-12-20: '🚌 셔틀 등하원 구역 찾기' 초등 목록에 K호(2구역 · ※ 4시 수업 등원만 1구역) 칩을 추가하고
//             중등 K호 안내에도 (※ 4시 수업 등원만 1구역)을 붙였으며, 전체 탭에서는 같은 이름의 K호 칩이
//             두 번 보이지 않게 하나만 남기도록 정리했으므로(index.html·campus.html) 캐시 이름을 20261220-06 로 올렸다.
// 2026-12-20: 배치도 SVG 1구역 상자 글씨를 최신 표기(K호(4:00등원)·Q호(4:00등원/6:25하원)·A-2호(6:25등원)·
//             H-1호(4:00등원))로 맞추고 상자 높이를 2구역과 같게 올렸으며, 내장 A4 인쇄 PDF
//             (CAMPUS_PRINT_PDF_B64)를 최신 인쇄 뷰로 다시 만들어 넣었으므로(index.html·campus.html)
//             캐시 이름을 20261220-07 로 올렸다.
// 2026-12-20: 등원 초등 18:15 수업에 Backup 셔틀 A-2호[D-1호 · 6:15 등원 Backup], 하원 초등 18:25 정각출발에
//             Backup 셔틀 Q호[C호 · 6:25 하원 Backup]를 추가(고정 코스 없음·정류장 0곳)하고, 기사님 번호가 아직 없는
//             지원 셔틀은 안내 상자 안 버튼 줄을 빼며, 작은 휴대폰에서 셔틀 선택 칸 노선명이 잘리지 않게 줄 수를
//             늘렸으므로(data.json·index.html·admin.html·driver.html) 캐시 이름을 20261220-08 로 올렸다.
// 2026-12-20: 등원 초등 16:00(4:00) 수업에 Backup 셔틀 Q호[AA호 · 4:00 등원 Backup]를 추가
//             (고정 코스 없음·정류장 0곳, 담당 권헌봉기사님(Q호), 1구역)했으므로(data.json)
//             캐시 이름을 20261220-09 로 올렸다.
// 2026-12-22: admin.html 📂 엑셀 불러오기가 학원_통합자료(날짜·학생이름·학년/구분·수업요일·등원셔틀 등)를
//             읽게 보강했고, 검색 목록에서 반명·셔틀·수업시간·날짜가 잘리지 않게 줄을 바꾸게 했으므로(admin.html)
//             캐시 이름을 20261222-01 로 올렸다.
// 2026-12-22: admin.html 1번 카드 입력칸을 입력됨=파란 글씨(.is-filled)·미입력=노란 글씨(.is-empty)로 구분하고
//             첫수업/이동일 칩·기사님 2명 합승 콤보·아직 고르지 않은 선택기(2번·2수업·✏️ 직접 수정·기사님 바꾸기)에
//             깜박임 안내(.blink-need·.blink-badge)를 넣었으므로(admin.html) 캐시 이름을 20261222-02 로 올렸다.
// 2026-12-22: admin.html 📊 엑셀 대장에 한 줄 추가 시 그 학생 정보를 검색 자료(localStorage cncShuttleRosterEditsV1)에
//             자동으로 반영·저장하고, 페이지를 열 때마다 명단 위에 병합하도록 했으므로(admin.html) 캐시 이름을 20261222-03 으로 올렸다.
// 2026-12-22: admin.html 요일 칩을 입력된 자료(명단 요일·반명 괄호 요일)로 자동 선택하고, 반명 선택·입력(1·2수업)과
//             엑셀 불러오기 명단에서도 요일을 자동 선택하며, 선택된 요일 칩을 파란색 계열로 또렷이 표시하도록 했으므로
//             (admin.html) 캐시 이름을 20261222-04 로 올렸다.
// 2026-12-22: admin.html 1번 카드 맨 위에 아주 크고 번쩍번쩍 빛나는 '📋 오늘(mm/dd) 신규생 명단 복사' 버튼과
//             날짜 선택 칸을 넣어 수업요일→수업시간→셔틀→출발시간→이름 순으로 정렬한 명단을 원클릭 복사하게 했으므로
//             (admin.html) 캐시 이름을 20261222-05 로 올렸다.
// 2026-12-23: index.html·campus.html 배치도(SVG)에서 4개 건물 핀을 카드 아래 실제 블록·승하차 구역까지
//             연결선(흰 헤일로+금색 선)+끝점(pin-dot)으로 내리고, 맥캠퍼스를 목5동 주민센터 위(551)에서
//             2구역 상단 왼쪽·홈플러스 블록 동쪽 끝(475)으로 옮김(카드 cx 502) — index.html·campus.html 이
//             바뀌었으므로 캐시 이름을 20261223-02 로 올렸다.
// 2026-12-23: 배치도 연결선·맥캠퍼스 위치 수정에 맞춰 내장 A4 인쇄 PDF(CAMPUS_PRINT_PDF_B64)를
//             최신 인쇄 뷰로 다시 만들어 넣었으므로(campus.html · 미니앱 ee8·dae) 캐시 이름을 20261223-03 으로 올렸다.
// 2026-12-23: admin.html 엑셀 보관대장의 날짜 표기를 '첫수업:01/05' · '이동일:01/05' (월·일 두 자리, 콜론)로
//             바꾸고 옛 표기('첫수업 12/15'·'[첫수업] 12/16')도 새 표기로 정리하도록 했으므로(admin.html) 캐시 이름을 20261223-04 로 올렸다.
// 2026-12-23: 배치도에서 맥캠퍼스 화살촉 끝을 2구역 점선 상자 바깥(홈플러스 블록 동쪽 위 444,138)으로 옮기고
//             4개 건물 연결선 끝의 동그란 점(pin-dot)을 예쁜 화살촉(pin-arrow)으로 바꿨으므로(index.html·campus.html·
//             내장 A4 PDF·미니앱 ee8·dae) 캐시 이름을 20261223-05 로 올렸다.
// 2026-12-23: 배치도 4개 건물의 화살촉을 아래를 가리키는 지도 핀 아이콘(pin-mark, 흰 원 안 ↓)으로 바꾸고
//             핀 끝을 모두 y=107 로 맞춰 맥캠퍼스·광장빌딩3차를 2구역·블록 상단 바로 위로 올렸으므로
//             (index.html·campus.html·내장 A4 PDF·미니앱 ee8·dae) 캐시 이름을 20261223-06 으로 올렸다.
// 2026-12-23: admin.html 🧹 다음 학생 입력(resetStudentForm) 때 1수업 요일(복수 선택) 칩도 이전 학생의
//             자동·수동 선택을 모두 지우고 '선택 없음'으로 되돌리도록 했으므로(admin.html) 캐시 이름을 20261223-07 로 올렸다.
// 2026-12-23: 배치도 연결선을 <path> 라운드 꺾임으로 바꿔 우성어펠타운(86,140)·양지빌딩(240,146)은 전과 같이 길게 직선,
//             광장빌딩3차는 한 번 꺾어 1구역 우상단 모서리(381,112), 맥캠퍼스는 한 번 꺾어 2구역 좌상단 모서리(462,112)를
//             가리키게 하고, 1·2구역 상자는 셔틀번호 목록을 빼고 '1구역(셔틀·등하원장소)'로 간결하게 줄여 누르면 셔틀 전체
//             목록이 담긴 팝업(#zone-popup)이 열리도록 했으므로(index.html·campus.html·내장 A4 PDF·미니앱 ee8·dae)
//             캐시 이름을 20261223-08 로 올렸다.
// 2026-12-23: index.html 등·하원 수업시간 선택 팝업의 상단 배너(등원/하원 + 수업시간)를 네이티브 <select> 드롭다운으로
//             바꿔 닫기·메인 이동 없이 그 자리에서 다른 수업시간을 고르면 셔틀 목록·운행 대수가 즉시 바뀌게 했으므로
//             (index.html·미니앱 ee8) 캐시 이름을 20261223-09 로 올렸다.
// 2026-12-23: index.html 셔틀 상세 노선표 상단 배너(등원/하원 + 수업시간)도 <select> 드롭다운으로 바꿔, 다른 수업시간을
//             고르면 같은 셔틀이 있으면 그 시간대 노선표로 유지하고 없으면 그 시간대 셔틀(호차) 선택 팝업으로 전환하게 했으므로
//             (index.html·미니앱 ee8) 캐시 이름을 20261223-10 으로 올렸다.
// 2026-12-24: 등원 초등 18:15(6시15분) Backup 셔틀 A-2호의 담당 기사님을 장상운기사님(A-2호) 010-9161-2322,
//             차량안전Tr.를 이정화Tr. 010-5281-4388로 등록했으므로(data.json·미니앱 ee8·06f·076)
//             캐시 이름을 20261224-01 로 올렸다.
// 2026-12-24: 전체 문구 '차량' → '셔틀' 일괄 수정(부서·직책명 차량팀·차량팀장·차량부팀장·차량안전Tr.·차량안전선생님은 유지) —
//             index·campus·admin·driver·timetable·data.json·webmanifest·내장 A4 인쇄 PDF·미니앱 5종(ee8·dae·06f·076·99c)이
//             바뀌었으므로 캐시 이름을 20261224-02 로 올렸다.
// 2026-12-24: 이용 매뉴얼 전면 업데이트 — 모달(#manual-modal)·A4 1장 인쇄면(#a4-manual) 문구를 최신 화면·기능
//             (팝업·상세 노선표 상단 수업시간 드롭다운 ∨, 캠퍼스 배치도 1·2구역(셔틀·등하원장소) 현장사진·셔틀 목록 팝업,
//             직선·꺾임 화살표, 강사·강의실 검색창)에 맞추고, 매뉴얼 캡처 8장(manual/step*.png)을 최신 화면으로 새로 촬영,
//             내장 A4 매뉴얼 PDF(MANUAL_PRINT_PDF_B64)·미니앱 ee8b0627 도 새로 만들어 넣었으므로(index.html·manual 8장·
//             미니앱 ee8b0627) 캐시 이름을 20261224-03 으로 올렸다.
// 2026-12-24: 캠퍼스 배치도 — 1·2구역 상자를 지도 한가운데(가로 중심 340 · 세로 중심 198)에 나란히(폭 86, 간격 22) 배치하고,
//             스타벅스·공영주차장 ↔ 목5동 주민센터를 잇는 좁은 사잇길(부드러운 세이지 톤 + 가운데 흰 점선, y=198)을
//             새로 그렸으며, 광장빌딩3차·맥캠퍼스 꺾임 화살표 끝점을 새 상자 모서리(329,155 · 437,155)에 맞추고 홈플러스·
//             주민센터 블록 폭·블록 글자 위치를 정돈했으므로(index.html·campus.html·내장 A4 인쇄 PDF·미니앱 ee8b0627·dae49251)
//             캐시 이름을 20261224-04 로 올렸다.
var MAX_ENTRIES = 48;                     // 캐시에 남겨 둘 파일 수 상한

var OFFLINE_HTML = '<!DOCTYPE html><html lang="ko"><head><meta charset="utf-8" />' +
  '<meta name="viewport" content="width=device-width, initial-scale=1" />' +
  '<title>인터넷 연결을 확인해 주십시오</title>' +
  '<style>html,body{margin:0;height:100%;background:#f6f4ef;color:#181a1f;' +
  "font-family:'Pretendard',-apple-system,'Apple SD Gothic Neo',sans-serif}" +
  '.w{height:100%;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:14px;padding:24px;text-align:center}' +
  '.e{font-size:40px}.t{font-size:16px;font-weight:800}.d{font-size:13px;line-height:1.6;color:#5c606b}' +
  '.b{border:0;border-radius:12px;background:#c81e2b;color:#fff;font-family:inherit;font-size:14px;' +
  'font-weight:800;padding:12px 22px;cursor:pointer}</style></head><body><div class="w">' +
  '<div class="e">🚌</div><div class="t">인터넷 연결을 확인해 주십시오</div>' +
  '<div class="d">저장해 둔 화면은 보이지만, 최신 노선·공지는<br />연결된 뒤에 다시 열어 주십시오.</div>' +
  '<button class="b" onclick="location.reload()">다시 열기</button></div></body></html>';

// 새 서비스 워커는 기다리지 않고 바로 활성화한다(수정 내용이 빨리 반영되도록).
self.addEventListener('install', function () {
  self.skipWaiting();
});

self.addEventListener('activate', function (event) {
  event.waitUntil((async function () {
    // 이전 버전이 남긴 캐시는 지운다.
    var keys = await caches.keys();
    await Promise.all(keys.filter(function (k) {
      return k.indexOf('cnc-shuttle-') === 0 && k !== CACHE;
    }).map(function (k) { return caches.delete(k); }));
    await self.clients.claim();   // 열려 있는 화면도 바로 이 워커가 맡는다
  })());
});

// 같은 파일을 가리키는 주소는 하나로 모은다(/index.html?t=123 → /index.html)
function canonKey(url) {
  var path = url.pathname;
  if (path.charAt(path.length - 1) === '/') path += 'index.html';
  return url.origin + path;
}

async function trim(cache) {
  try {
    var keys = await cache.keys();
    var over = keys.length - MAX_ENTRIES;
    for (var i = 0; i < over; i++) await cache.delete(keys[i]);
  } catch (e) { /* 정리는 실패해도 화면과 상관없다 */ }
}

self.addEventListener('fetch', function (event) {
  var req = event.request;

  // 화면 이동·파일 받기는 GET만 다룬다.
  if (req.method !== 'GET') return;

  var url;
  try { url = new URL(req.url); } catch (e) { return; }

  // 바깥 주소(방문자 수 집계 등)는 그대로 브라우저에 맡긴다.
  if (url.origin !== self.location.origin) return;

  // 일부만 받는 요청(동영상 등)은 건드리지 않는다.
  if (req.headers.has('range')) return;

  event.respondWith((async function () {
    var cache = await caches.open(CACHE);
    var key = canonKey(url);
    try {
      // 네트워크 우선 — 캐시 방지 헤더가 있어도 항상 새 파일을 받는다.
      var fresh = await fetch(req, { cache: 'no-store' });
      if (fresh && fresh.ok) {
        var copy = fresh.clone();
        cache.put(key, copy).then(function () { trim(cache); }).catch(function () {});
      }
      return fresh;
    } catch (e) {
      // 인터넷이 끊겼을 때만 저장해 둔 파일을 쓴다.
      var hit = await cache.match(key);
      if (hit) return hit;
      if (req.mode === 'navigate') {
        return new Response(OFFLINE_HTML, {
          status: 200,
          headers: { 'Content-Type': 'text/html; charset=utf-8' }
        });
      }
      return Response.error();
    }
  })());
});
