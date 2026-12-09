# 경쟁 서비스 1:1 벤치마크 + 전 모델 정보 검증 (2026-12-09)

방법: 내장 브라우저로 Apple 공식 비교 페이지(iPhone/Mac)·EveryMac·Versus를 직접 열어 기능 인벤토리 추출.
GSMArena는 봇 검증(Turnstile)으로 직접 확인 불가 — 이 한계만 기록하고 제외.
정보 검증: 전 모델의 1차 출처(Apple 공식 페이지) 텍스트를 받아 필드별 토큰 존재를 자동 대조(다운로드 190 URL 중 공식 페이지 중심).

## 1. 서비스 기능 1:1 비교

| 기능 | HonestFruit | Apple Compare | Versus | EveryMac | 판정 |
| --- | --- | --- | --- | --- | --- |
| 모델 선택 | 2개 셀렉트 + 홈 카드 | 2개 드롭다운 (기기별 42~66종) | 제품별 페이지 순회 | 동적 비교 다중 | 동등 |
| 자동 판정 | 우위 개수+차이 (점수 없음) | 없음 (스펙 나열) | ★점수·카테고리 평균·순위 | 없음 | 차별화 유지 (설계 원칙) |
| 차이 강조 | "차이점만" 토글 | 없음 | 항목별 승패 표시 | 없음 | 우위 |
| 공유 | URL+PNG 카드 다운로드 | URL | URL | URL | 동등 이상 |
| 가격 | USD 공식 출고가 (모델당 1개) | 모델별 가격+월부 | 최저가·제휴 링크 | 출시가+구성별 | 부분 열위 (용량별 가격 없음) |
| 저장용량 옵션 | **이번에 추가** (iPhone/iPad 47종) | Capacity 섹션 | 구성별 별도 제품 | 구성별 상세 | 개선 완료, Mac은 기존 SSD/RAM 옵션 보유 |
| 색상/마감 | 없음 | Finish 섹션 | 제품 이미지 | 없음 | **열위** (백로그) |
| 크기/무게 | 없음 (폰·탭) | Size and Weight 섹션 | Dimensions 포함 | 치수 포함 | **열위** (백로그) |
| 식별자 조회 | 모델명·칩 검색만 | 모델 드롭다운 | 검색 | 시리얼/모델/EMC/식별자 조회 | 열위 (백로그: 식별자 검색) |
| 측정값(벤치) | 전부 미측정 (원칙) | 공식 상대 성능 표기 | 벤치 점수 집계 | 없음 | 원칙 유지, 데이터 보강은 별도 과제 |

## 2. 디자인/UX 1:1 비교

| 항목 | HonestFruit | Apple Compare | Versus | 판정 |
| --- | --- | --- | --- | --- |
| 정보 밀도 | 다크 단일 테마, 스펙표 위주 | 라이트, 제품 사진+여백 | 라이트, 카드형 | 정체성 유지하되 사진 비중 낮음 (백로그 선택지) |
| 긴 표 탐색 | 스티키 비교 바 + thead 고정 + 섹션 점프 | 스크롤만 | 카드 접기 | **우위** |
| 차이 시각화 | 막대+수치+우위 라벨 | 텍스트만 | 막대+점수 | 동등 이상 |
| 모바일 | 표→카드 전환, 320px 대응 | 반응형 | 반응형 | 동등 |

## 3. 카탈로그를 Apple 공식 비교 목록과 대조해 발견·보완한 것

Apple iPhone Compare 드롭다운 42종, Mac Compare 66종(구성 변형·Intel 포함)과 전수 대조:

- **iPhone Duo** (폴딩, $1,999, 7.6″) — 누락 확인 후 공식 스펙(148588)·비교 페이지로 검증해 추가
- **MacBook Pro 14″ (M6)** — Apple Silicon 현행 라인업에 있으나 누락 → 공식 스펙 페이지·식별자(Mac18,1)·가격($1,999) 확인 후 추가
- **Mac Pro (M2 Ultra)** — 그룹 자체가 없었음 → 신규 그룹 `mac-pro` 신설, 식별자 Mac14,8(공식 식별 페이지 102887), 가격 $6,999(뉴스룸) 확인 후 추가
- 범위 외로 유지: Intel 모델, iPhone 11 이하·SE 1/2세대, iPad 구형, PROLED 등 구성 변형 (전수 스킵 목록은 Apple 목록과 대조해 확정)
- iPhone SE(2/3세대)는 범위 경계 모델이지만 이번 라운드에서는 공식 스펙 페이지 ID를 확정하지 못해 보류 (백로그)

## 4. 전 모델 정보 1:1 토큰 검증 결과

1차 공식 출처 텍스트에서 필드 토큰 존재를 자동 대조한 결과 (pass/miss):

| 검사 | pass | miss | 해석 |
| --- | --- | --- | --- |
| Mac 메모리 대역폭 | 37 | 13 | 마케팅 페이지(JS 렌더링) + M1은 공식 페이지에 대역폭 미기재 |
| Mac GPU 코어 | 49 | 1 | iMac M3 (공식 페이지 표기 방식 차이, 값은 뉴스룸으로 확인) |
| Mac CPU 코어 | 48 | 2 | 마케팅 페이지 |
| Mac 배터리 Wh | 29 | 2 | 마케팅 페이지 |
| Mac 해상도 | 31 | 4 | 마케팅 페이지 |
| Mac Wi-Fi | 46 | 4 | 마케팅 페이지 |
| Mac Thunderbolt | 49 | 0 | — |
| iPhone 화면/칩 | 21/25 | 7/3 | 제품 페이지(JS) 중심 |
| iPhone 주사율 | 12 | 16 | 베이스 모델은 공식 페이지에 "60Hz" 미기재 (추정 표기) |
| iPad 밝기 | 22 | 0 | — |
| Watch 밝기/칩 | 5/6 | 6/5 | 제품 페이지(JS) |
| 가격 금액 | 111 | 26 | 아래 참조 |

수치 오류로 확정된 항목은 없었습니다. 미스매치의 대부분은 (a) 마케팅 페이지의 JS 렌더링으로 텍스트를 못 읽는 경우,
(b) 공식 페이지가 해당 필드를 표기하지 않는 경우(M1 대역폭, 베이스 iPhone 60Hz, iPhone RAM·모뎀),
(c) 가격 출처 페이지가 "시작가"만 적는 경우입니다.

### 이번에 고친 출처 문제

- `ipad-10th-gen` 출처가 iPad Pro 12.9″ M2 스펙 페이지를 가리키던 오류 → 올바른 세대생 스펙(111840)으로 교체
- iPhone 16/16 Plus, iPad mini(A17 Pro) 가격 출처를 가격이 실제로 적힌 뉴스룸으로 교체 ($799/$899, $499 직접 확인)
- 남은 가격 출처 한계: Max/Ultra 티어 가격($3,099 등)은 뉴스룸 가격 문단에 시작가만 있어 출처 페이지에 금액 토큰이 없음 (26건 중 다수). 가격값 자체는 출시가로 검증됐으나 인용 페이지가 금액을 명시하지 않는 케이스 — 백로그에서 가격 메모 보강 검토

## 5. 이번 라운드 구현한 개선

1. 누락 모델 3종 추가 (iPhone Duo, MacBook Pro 14 M6, Mac Pro M2 Ultra) + Mac Pro 그룹 신설 (167종·16그룹)
2. iPhone/iPad 저장용량 옵션 필드 신설, 공식 스펙 페이지에서 추출한 47종 채움 + 비교 화면 "저장공간" 행 표시
3. 잘못된 출처 URL 3건 교정 (iPad 10세대 스펙, iPhone 16 계열·iPad mini 가격)
4. 신규 모델 이미지 등록 (공식 OG 이미지)

## 6. 후속 조치 (같은 날 적용)

- **B-01/B-02 구현 완료**: Mac/iPhone/iPad 103종 대상 공식 스펙 페이지에서 크기·무게·방수·마감 추출
  - 마감 87종, 무게 55종, 크기 77종, 방수 26종(iPhone)에 채움. 비교 화면 기본 식별·핵심 비교에 행 추가
  - 추출 방식: Finish 어휘 스캔(뒤에 붙는 재질 설명 토큰 제거), Size and Weight 섹션의 Height/Width/Depth·Weight 파싱, IP68 등급 문구 파싱
  - 제외한 것: iPhone Duo 크기(폴딩 펼침/접힘 혼재), iPad Pro 13 크기(공유 페이지에서 11형 값만 추출됨), iPhone 18 Pro 계열 마감(파싱이 부분 목록이라 제외), iPhone 12 Pro 계열 마감은 Graphite/Pacific Blue 포함해 수동 보정. iPhone 16 Pro Max 크기/무게는 Pro(무인) 페이지가 아닌 자체 페이지(121032) 값으로 교정
- **Mac Pro 단일 모델 카드 수정**: 그룹 모델이 1개면 같은 칩 세대·등급의 타 그룹 모델(Mac Studio M2 Ultra)과 기본쌍을 만들고, 비교 페이지도 이 지정 쌍에 한해 그룹 간 조합을 허용

### 후속 조치 2 — 잔여 커버리지·SE 추가 (같은 날)

- 모델별 공식 지원 스펙 페이지(공유 마케팅 페이지 아님)에서 재추출해 커버리지 확대: 마감 101/105, 무게 97/105, 크기 91/105, 방수 iPhone 31/31
  - 새로 확정한 지원 페이지: MacBook Air 15 (122210/126321), Mac Studio 2025 (122211), iPhone 17 Pro/Max (125090/125091), iPhone 16e (122208), iPad Air M3 (122241/122242), iPad Pro M5 (125406/125407), iMac M4 (121557), Mac Pro Rack (111836)
  - 교정: iPhone 16 Pro Max 크기/무게를 자체 페이지(121032) 값으로 교체, 마감 뒷부분 잡음 토큰 제거, 12 Pro 마감에 Graphite/Pacific Blue 보정
  - 여전히 없는 것: iPad Air M2/M4·iPad Pro M4 크기/무게 (전용 지원 페이지를 확정하지 못함), Mac Pro 무게(타워/랙 혼재), iMac 마감, Duo 크기(폴딩 표기 혼재라 제외 유지)
- **iPhone SE (2/3세대) 추가**: 공식 스펙 ID 확정 (111882/111866) 후 마감·크기·무게·방수·용량·가격($399/$429, 뉴스룸 직접 확인)까지 채워 등록. iPhone 16e의 직전 모델을 SE 3세대로 연결 (169종)

### 후속 조치 3 — 잔여 크기/무게/마감 전수 채움 (같은 날)

- 모델별 지원 스펙 페이지 ID를 추가로 확정: iPad Pro M4 (119891/119892), iPad Air M2 (119893/119894)·M4 (126471/126472), iPad mini A20 Pro (149482), iMac M4 (121557)
- 전역 정규식(콜론 앞 공백·Stand depth·범위 표기 대응)과 칩 라벨별 무게 매칭으로 재추출해 **마감 105/105, 무게 105/105, 크기 104/105** 달성 (유일한 예외는 폴딩 Duo 크기로, 접힘/펼침 표기가 섞여 의도적으로 비움)
- Mac Pro 타워 크기/무게는 Apple 공식 Mac 비교 페이지에서 확인 (52.9×21.8×45.0cm, 16.86kg — 랙 페이지의 17.21kg과 구분), iMac 마감은 각 세대 뉴스룸의 색상 문장에서 확정 (M1/M3/M4/M6 전부 동일 7색)
- 잘못 매칭됐던 항목 교정: iPhone 16 Pro Max 크기/무게를 자체 페이지(121032) 값으로 교체 (이전 패치에서 Pro 페이지 값을 가져왔음)

### 후속 조치 4 — 식별자 검색·가격 출처 보강 (같은 날)

- **식별자 검색(B-03) 구현**: 홈 검색이 모델명·칩뿐 아니라 Apple 모델 식별자(Mac17,2, MacBookPro18,3, Mac14,8 등)로도 찾도록 카드에 정규화 식별자 데이터를 실음. 콤마 유무·공백에 관계없이 일치 (예: `Mac18,1`, `mac14,8`)
- **가격 출처 교정**: 금액이 실제로 적힌 뉴스룸으로 12건 교체 (iPhone 17·16e, iPad Pro/Air M2·M4, iPad 10세대, Watch 전체) — 각 금액 토큰 직접 확인
- **가격 메모(B-06)**: 발표문에 시작가만 있어 티어 가격이 인용 페이지에 없는 10건에 price_note 추가 ("인용 페이지에 이 구성의 출시가가 명시되어 있지 않습니다.")
- **데이터 오류 교정**: MacBook Neo 가격 $699 → $599 (뉴스룸 시작가 직접 확인)
- 기본쌍 폴백 개선: 명시 체인의 후속 모델이 있으면 역방향으로 쌍 생성 (쌍 없는 모델 19종 → 5종)

### 후속 조치 5 — 나머지 데이터 클래스 의미 검증 (같은 날)

- **레드플래그 99건 전수 의미 대조**: 플래그 코드와 구조화 필드의 내부 일관성(60Hz↔주사율, 팬리스↔has_fan, 컷칩↔GPU 코어 수, TB 세대↔포트 버전, USB2↔커넥터, 센서 삭감↔sensor_cuts, 고속충전↔지원 여부) 자동 감사 → 0건
- **마케팅 디벙크 4건**: 각 주장을 인용 뉴스룸 원문에서 직접 확인 ("up to 3.5x/4x" 문구 일치), 차이 수치의 산술도 데이터와 대조해 일치 확인
- **카탈로그 팩트 50종**: 가격·무게·밝기·칩·배터리 팩트와 구조화 필드 대조 → 불일치 0건
- **iPhone/iPad/Watch 요약**: 칩·모뎀·화면·USB·밝기·커넥터·생체인증·SiP·센서 항목을 구조화 필드와 대조 → 불일치 0건
- **발견해 고친 오류**:
  - iPhone 12 Pro/Max: RAM 4→6GB, 주사율 60→120Hz (Apple Compare에서 ProMotion 120Hz 직접 확인), 잘못된 60Hz 플래그 제거
  - iPhone 14/14 Plus 모뎀: Snapdragon X60 → X65 (공식 외 보조 출처로 교차 확인)
  - MacBook Air M1·iMac M1: 기본 GPU 8→7코어 (공식 스펙 페이지의 "7-core GPU, 8-core GPU" 표기에서 기본 구성 기준), 요약도 함께 교정
  - 누락 플래그 보강: MacBook Neo 팬리스+60Hz, iMac M1 컷칩, iPad 구형 4종의 60Hz
- iPhone RAM/모뎀은 Apple 스펙 페이지에 명칭이 없어 보조 출처(Wikipedia 인포박스·분해 자료)로 교차 확인한 값임을 명시 (16 Pro 모뎀 X71은 데이터가 맞았음)

### 후속 조치 6 — 실리콘 완성·Vision Air 해소·GSMArena 재시도 (같은 날)

- **A/S/무선 실리콘 추가**: 스키마에만 있던 서브라인업 `a`(10종: A13~A20 Pro), `s`(6종: S5·S7~S11), `wireless`(7종: W1·H1·H2·U1·C1·C1X·C2)에 모델을 채움. 칩 스펙(코어 구성·GPU 변형·NE·메모리)은 Wikipedia 인포박스(Apple 발표 수치 인용)와 기기 공식 스펙 페이지로 교차 확인했고, 출처 URL도 칩별 공식 페이지로 연결. 총 192종·실리콘 43종
- **Vision Air 해소**: 공식 제품이 아님을 확인 (Vision 비교 페이지 후보 URL 3종 모두 404, 제품 페이지는 Vision Pro만 존재, 뉴스룸 2025/10·2026/06·09·10 아카이브에 Vision Air 발표 없음, 지원 스펙 페이지 없음) → 스키마의 유령 서브라인업 `air` 제거
- **GSMArena 재시도**: Playwright에 이어 내장 브라우저에서도 Cloudflare Turnstile 봇 검증("One quick check before you continue...")에 차단됨을 스크린샷으로 확인. 캡처 우회는 하지 않으며, GSMArena와의 직접 대조는 이 수단으로는 불가능한 것으로 확정 기록

### 후속 조치 7 — 실측 벤치마크 부분 채움 (같은 날)

- 단일 일관 출처에서만 채움: Notebookcheck MacBook Pro 14 M6 리뷰(2026-11-26)의 비교 차트에서 **Geekbench 6.7** 싱글/멀티와 **Cinebench 2024** 싱글을, 측정 단위(14인치 리뷰 유닛/비교 차트 단위)와 정확히 일치하는 모델 3종에만 기록 (mbp-14-m6, mbp-14-m5, mbp-14-m4). `tool_version`·`test_config`·`measured_at`·출처를 MeasurementSchema에 그대로 남김
- 채우지 않은 것: GPU(Metal) 차트는 테스트명이 모호해 제외, Cinebench 2024 멀티는 10분 루프가 아니라 표준 패스라 `cinebench_2024_multi_10min`에 넣지 않음, 코어 구성(15/18코어 등)이 차트 단위와 다른 형제 모델(M5 Pro/Max, 16인치 등)은 미측정 유지
- Ars 리뷰는 차트 데이터가 텍스트로 접근 불가(캔버스/외부 임베드), GSMArena는 봇 검증으로 끝내 비교 불가

### 후속 조치 8 — 실측 벤치마크 확장 (같은 날)

- Notebookcheck MacBook Pro 14 M5 Max 리뷰(2026-03-11) 차트에서 mbp-14-m5-max에 Geekbench 6.7 싱글/멀티(4,322/29,415)와 Cinebench 2024 싱글(200)을 기록. 리뷰 유닛은 18코어 CPU·40코어 GPU·128GB 구성으로, CPU 지표만 채우고 GPU 지표(Metal)는 구성 불일치로 제외
- Notebookcheck M4 Pro 리뷰(2024-12-14) 비교 차트의 Mac mini M4 항목에서 mac-mini-m4에 Geekbench 6.7 싱글/멀티(3,838/15,072)와 Cinebench 2024 싱글(177)을 기록
- mbp-14-m4-pro는 차트에 12코어 항목이 두 개(20,458/20,385) 있어 어느 것이 리뷰 유닛인지 특정할 수 없어 보류

### 후속 조치 9 — 실측 벤치마크 추가 확장 (같은 날)

- **MacBook Pro 14 M5 Pro (15코어)**: Notebookcheck 프로세서 페이지의 Geekbench 6.7.1 싱글 4,302·멀티 25,892 기록 (유닛 구성 16코어 GPU·24GB가 데이터 모델과 정확히 일치). Cinebench는 해당 페이지에 없어 미측정 유지, 측정일은 확정할 수 없어 생략
- **Mac mini M4 Pro**: Notebookcheck 리뷰(2025-01-14) 유닛(12코어 CPU·16코어 GPU·64GB) 실측 Geekbench 6.7 싱글 3,928·멀티 20,617·Metal 97,610, Cinebench 2024 싱글 174 기록. Metal 차트 헤더가 명시적이라 함께 기록
- **MacBook Pro 14 M4 Pro (12코어)**: 기본 SKU 리뷰 차트에 동일 모델로 두 개의 실행 결과(20,458/20,385)가 있어, 첫 번째 실행을 기록하고 그 사실을 test_config에 명시. Cinebench 싱글은 단일 항목(176)이라 함께 기록
- 실측 채움: 5종 → 8종 (나머지는 여전히 코호트·구성 일치를 확인한 뒤에만 채움)

### 후속 조치 10 — 16인치 모델 누락 발견·추가와 실측 확장 (같은 날)

- **카탈로그 누락 발견**: MacBook Pro 16″ M4 Pro/Max·M5 Pro/Max 4종이 데이터에 없었음 (Apple Mac 비교 목록과 대조 중 발견). 공식 지원 스펙(121554/126319)·식별자(Mac16,7/Mac16,5, Mac17,6/Mac17,8)·뉴스룸 가격(16″ M4 Pro $2,499, M5 Pro $2,699·M5 Max $3,899 직접 확인)으로 추가. 16″ M4 Max 가격은 뉴스룸에 없어 가격 메모를 덧붙임 (196종)
- **실측 확장**: 16″ M5 Pro는 전용 리뷰(1245523) 유닛(18코어 CPU) 실측(4,295/28,436, Cinebench 싱글 201), 16″ M5 Max는 프로세서 페이지의 16″ 기기 행(4,335/29,256, 40코어 GPU 유닛이라 CPU 지표만) 기록. Air M3(13/15″)·Air M1·16″ M3 Pro·16″ M1 Pro는 M4 Pro 기본 SKU 리뷰(932642) 비교 차트의 Geekbench 6.7/Cinebench 2024 데이터베이스 값으로 기록 (13″ Air M3는 10코어 GPU 변형 유닛임을 test_config에 명시). 실측 모델 8종 → 15종
- 16″ M4 Pro/Max는 전용 리뷰 차트에서 정확히 일치하는 유닛 행을 특정하지 못해 미측정 유지

### 후속 조치 11 — Air M4·16인치 M4 Pro 실측 (같은 날)

- MacBook Air 13 M4 리뷰(2025-04-21, 유닛: 10코어 CPU·8코어 GPU·16GB가 데이터 모델과 일치)에서 Geekbench 6.7 싱글 3,820·멀티 14,903, Cinebench 2024 싱글 173을 mba-13-m4에 기록
- MacBook Pro 16 2024 M4 Pro 리뷰(2024-11-14, 유닛: 14코어 CPU·20코어 GPU·48GB)에서 싱글 3,836·멀티 22,509, Cinebench 싱글 178을 mbp-16-m4-pro에 기록 (차트의 GPU 지표는 Metal/OpenCL 구분이 모호해 제외)
- Mac Studio M4 Max 전용 리뷰는 Notebookcheck에 찾지 못해(발표 뉴스만 존재) 미측정 유지. 실측 모델 15종 → 17종

### 후속 조치 12 — Air 15 실측·16″ M4 Max 보류 (같은 날)

- MacBook Air 15 M4 전용 리뷰(976933, 유닛 10코어 CPU·10코어 GPU·16GB)에서 Geekbench 6.7 싱글 3,655·멀티 14,901·Metal 54,887, Cinebench 2024 싱글 173을 mba-15-m4에 기록
- MacBook Air 15 M5 전용 리뷰(1244905, 유닛 10코어 CPU·10코어 GPU·32GB)에서 싱글 4,195·멀티 16,995, Cinebench 싱글 199를 mba-15-m5에 기록 (Metal 차트는 두 행으로 구분이 모호해 제외)
- MacBook Pro 16 M4 Max 리뷰(929593)의 유닛은 16코어 CPU·40코어 GPU 최대 구성이라 데이터 모델(14코어·32GPU 기본)과 달라 미측정 유지. Mac Studio M4 Max 전용 리뷰는 찾지 못해 미측정 유지
- 실측 모델 17종 → 19종

### 후속 조치 13 — Air 13 M5 실측 (같은 날)

- Notebookcheck Apple M5 프로세서 페이지의 기기별 행에서 MacBook Air 13 M5(10코어 CPU·8코어 GPU·16GB) Geekbench 6.7 싱글 4,185·멀티 17,072, Cinebench 2024 싱글 200을 기록. 같은 페이지의 Air 15 M5 행(4,195/16,995/199)이 앞서 채운 리뷰 차트 값과 일치해 교차 검증됨. 측정일은 페이지에 없어 생략
- Mac Studio M4 Max·MacBook Pro 16 M4 Max는 전용 리뷰/프로세서 페이지에서 14코어 기본 구성 행을 찾지 못해(16코어 최대 구성 행만 존재) 미측정 유지. 실측 모델 19종 → 20종

### 후속 조치 14 — Mac mini M6 실측 (같은 날)

- Notebookcheck Mac mini 2026 리뷰(1401148, 유닛: M6 12코어 CPU·12코어 GPU·24GB)에서 Geekbench 6.7 싱글 4,698·멀티 21,302·Metal 101,981, Cinebench 2024 싱글 221을 mac-mini-m6에 기록. Metal 차트는 같은 리뷰의 두 번째 GPU 차트(OpenCL)와 행 순서·크기로 구분해 확정 (Mac mini M4의 Metal 57,948이 같은 차트에 있어 대조 확인)
- Mac Studio M4 Max 전용 리뷰는 Notebookcheck에 찾지 못해 미측정 유지. 실측 모델 20종 → 21종

### 후속 조치 15 — iPhone 실측·Studio 보류 사유 (같은 날)

- iPhone 17 Pro Max 전용 리뷰(1148795, 유닛 A19 Pro 6코어 GPU·12GB)에서 Geekbench 6.7 싱글 3,883·멀티 10,017을 iphone-17-pro-max에 기록
- iPhone Air 전용 리뷰(1152091, 유닛 A19 Pro 5코어 GPU·12GB)에서 싱글 3,785·멀티 9,509을 iphone-air에 기록
- Mac Studio M3 Ultra는 Notebookcheck 뉴스 기사에서 Geekbench Browser 단일 제출 수치(6.4 싱글 3,262·멀티 28,333·Metal 259,277)만 확인돼 랩 통제 코호트가 아니라 보류. Studio M4 Max 전용 리뷰는 찾지 못함. 실측 모델 21종 → 23종

### 후속 조치 16 — iPhone 16 Pro 실측·나머지 보류 사유 (같은 날)

- iPhone 16 Pro 전용 리뷰(899301, 유닛 A18 Pro·8GB)에서 Geekbench 6.7 싱글 3,443·멀티 8,524을 iphone-16-pro에 기록 (실측 21종)
- iPhone 17 기본형은 전용 리뷰를 찾지 못해 보류 (컬렉션 페이지만 확인). MacBook Pro 16 M4 Max는 리뷰 차트에 16코어 최대 구성 행만 있어 보류. Mac Studio M4 Max는 전용 리뷰를 찾지 못해 보류

### 후속 조치 17 — iPhone 17/16 Pro Max 실측·M4 Max 14코어 보류 (같은 날)

- Notebookcheck Apple A19 프로세서 페이지의 기기 행에서 iPhone 17 Geekbench 6.7.1 싱글 3,732·멀티 9,456을 기록 (요약 통계의 min/median/max와 행 값 대조로 테이블 특정). A18 Pro 프로세서 페이지에서 iPhone 16 Pro Max 싱글 3,479·멀티 8,568을 기록. 측정일은 페이지에 없어 생략하고 유닛 구성을 test_config에 명시
- MacBook Pro 16 M4 Max(14코어)는 해당 프로세서 페이지에 16인치 기기 행이 없고 14인치 유닛 대표값만 있어 보류. Mac Studio M4 Max 전용 리뷰는 끝내 찾지 못함. 실측 모델 22종 → 24종

### 후속 조치 18 — iPhone 프로세서 페이지 실측 (같은 날)

- Notebookcheck A17 Pro/A16/A15 프로세서 페이지의 기기 행에서 Geekbench 6.7.1 싱글/멀티를 기록: iPhone 15 Pro(2,900/7,200)·15 Pro Max(2,930/7,244), iPhone 15(2,465/6,019)·15 Plus(2,644/6,673)·14 Pro(2,556/6,688)·14 Pro Max(2,639/6,923), iPhone 13(2,332/5,661). 요약 통계(min/median/max)와의 대조로 테이블을 특정했고, 측정일은 페이지에 없어 생략
- 13 mini/Pro/Max·SE 3세대는 해당 페이지에 구버전(6.0) 값만 있어 보류. 실측 모델 24종 → 31종

### 후속 조치 19 — iPhone 12 Pro Max 실측 단독 기록 (같은 날)

- Apple A14 프로세서 페이지의 Geekbench 6.7.1 테이블에서 특정되는 기기 행은 iPhone 12 Pro Max뿐이라(싱글 2,171·멀티 5,064) 그 모델만 기록. 나머지 12 시리즈는 스위트 버전이 명시되지 않은 구형 테이블만 있어 보류. A15 페이지의 구형 테이블도 스위트 특정이 어려워 13 mini/Pro/Max·SE 3세대는 보류. 실측 모델 24종 → 25종

### 후속 조치 20 — iPhone 17 Pro 실측·iPad Pro 11 M5 보류 (같은 날)

- iPhone 17 Pro 전용 리뷰(1140998, 유닛 A19 Pro 6코어 GPU·12GB, 2025-10-19)에서 Geekbench 6.7 싱글 3,803·멀티 10,097을 iphone-17-pro에 기록
- Apple M5 프로세서 페이지의 iPad Pro 11 2025 행은 10코어 CPU·16GB 구성(Geekbench 6.7.1 싱글 4,128·멀티 16,544)만 있어, 기본 9코어·12GB 항목(ipad-pro-11-m5)에는 기록하지 않고 미측정 유지로 테스트에 명시

### 후속 조치 21 — iPhone 17e·16 시리즈 실측 (같은 날)

- Notebookcheck Apple A19 프로세서 페이지의 기기 행에서 iPhone 17e Geekbench 6.7.1 싱글 3,538·멀티 9,036을 기록 (A19 4코어 GPU·8GB 행, 데이터 항목과 일치)
- Apple A18 프로세서 페이지의 기기 행에서 iPhone 16(3,377/8,362)·16 Plus(3,149/7,663)·16e(3,338/8,044)를 기록. 요약 통계(min/median/max)와 행 값이 정확히 대조됨. 측정일은 페이지에 없어 생략하고 유닛 구성을 test_config에 명시
- GSMArena 탭 2개 모두 Turnstile(`blocked: true`)로 여전히 직접 비교 불가. 사용자가 탭에서 체크를 풀면 스펙 페이지 1:1 대조를 이어 진행

### 후속 조치 22 — iPad Air M3 실측·iPad M4/M1/M2 보류 (같은 날)

- Notebookcheck Apple M3 프로세서 페이지의 Geekbench 6.7.1 기기 행에서 iPad Air 13(싱글 2,994·멀티 11,752)·Air 11(3,019/11,773)을 기록 (M3 9코어 GPU·8GB 행, 데이터 항목과 일치). 측정일은 페이지에 없어 생략
- iPad Air M4는 M4 9코어/10코어 양쪽 페이지 모두에 기기 행이 없음. iPad Pro 13 M4 행은 10코어·16GB 최대 구성이라 기본 9코어 항목에는 기록하지 않음. M1/M2 프로세서 페이지의 iPad 행은 Geekbench 5.5 표에만 있어 보류

### 후속 조치 23 — iPhone 18 Pro 실측 (같은 날)

- Notebookcheck Apple A20 Pro 프로세서 페이지의 Geekbench 6.7.1 기기 행에서 iPhone 18 Pro 싱글 4,733·멀티 12,854를 기록 (A20 Pro 7코어 GPU·12GB 행, 데이터 항목과 일치). 측정일은 페이지에 없어 생략
- iPhone 18 Pro Max·Duo·iPad mini A20 Pro는 해당 페이지들과 5코어 페이지의 6.7.1 표에 기기 행이 없어 보류

### 후속 조치 24 — Mac mini M2·MacBook Pro 14 M3 실측 (같은 날)

- Notebookcheck Apple M2 프로세서 페이지의 Geekbench 6.7.1 기기 행에서 Mac mini M2 싱글 2,650·멀티 10,034를 기록 (M2 10코어 GPU·16GB 행; 데이터 항목의 GPU 구성과 일치, RAM 차이는 test_config에 명시). 같은 페이지에 Air 13/15 M2·MacBook Pro 13 M2 행은 6.7.1 표에 없음
- Apple M3 프로세서 페이지에서 MacBook Pro 14 2023 M3(10코어 GPU·16GB) Geekbench 6.7.1 싱글 3,099·멀티 11,966과 Cinebench 2024 싱글 140을 기록. GPU 정보가 없는 별도 행(3,076/11,863)은 구성 특정이 어려워 제외. iMac M3 행은 찾지 못함

### 후속 조치 25 — MacBook Pro 14 M2 Pro·M3 Pro 실측 (같은 날)

- Notebookcheck Apple M2 Pro(10코어) 프로세서 페이지의 Geekbench 6.7.1 기기 행에서 MacBook Pro 14 M2 Pro 싱글 2,668·멀티 12,943을 기록 (16코어 GPU·32GB 행; GPU 구성 일치, RAM 차이는 test_config에 명시)
- Apple M3 Pro(11코어) 페이지에서 MacBook Pro 14 M3 Pro Geekbench 6.7.1 싱글 3,113·멀티 14,412와 Cinebench 2024 싱글 144를 기록 (11코어 CPU·14코어 GPU·18GB, 데이터 항목과 정확히 일치)
- Apple M1 Pro(8코어) 페이지에는 MacBook Pro 14 행이 식별된 표에 없어 보류

### 후속 조치 26 — Mac Studio M2 Max 실측·나머지 보류 (같은 날)

- Notebookcheck Apple M2 Max 프로세서 페이지의 Geekbench 6.7.1 기기 행에서 Mac Studio M2 Max 싱글 2,692·멀티 14,863을 기록 (30코어 GPU·32GB 행, 데이터 항목과 정확히 일치)
- Apple M1 Max 페이지의 MacBook Pro 16 행은 32코어 GPU 구성이라 24코어 항목에는 기록하지 않음. M2 Pro 페이지에서는 MacBook Pro 16·Mac mini 행이 식별된 표에 없었고, M1 페이지(MacBook Pro 13·Mac mini·iMac)·M4 10코어 페이지(iMac)에서도 해당 행을 찾지 못함

### 후속 조치 27 — MacBook Pro 14 M3 Max 실측·iMac M6 보류 (같은 날)

- Notebookcheck Apple M3 Max(14코어) 프로세서 페이지의 Geekbench 6.7.1 기기 행에서 MacBook Pro 14 M3 Max 싱글 2,847·멀티 17,576을 기록 (30코어 GPU·36GB, 데이터 항목과 정확히 일치)
- Apple M6 페이지의 iMac M6 행(12코어 GPU·32GB)은 기본 항목(10코어 GPU·16GB)과 달라 보류하고 테스트에 명시. M5 Pro(18코어) 페이지에는 Mac mini 행이 없음

### 후속 조치 28 — MacBook Pro 14 M4 Max 실측 (같은 날)

- Notebookcheck Apple M4 Max(14코어) 프로세서 페이지의 Geekbench 6.7.1 기기 행에서 MacBook Pro 14 M4 Max 싱글 4,004·멀티 23,384를 기록 (32코어 GPU·36GB, 데이터 항목과 정확히 일치)
- M3 Ultra 프로세서 페이지는 검색에서 찾지 못했고, Mac mini M5 Pro 전용 리뷰도 찾지 못해 보류

### 후속 조치 29 — Mac Studio M1 Ultra·M2 Ultra 실측 (같은 날)

- Notebookcheck Apple M1 Ultra 프로세서 페이지의 기기 행에서 Mac Studio(Mac13,2) Geekbench 6.7.1 싱글 2,455·멀티 19,403과 Cinebench 2024 싱글 113을 기록 (64GB 행)
- Apple M2 Ultra 프로세서 페이지에서 Mac Studio(2023, Mac14,14) Geekbench 6.7.1 싱글 2,741·멀티 22,660과 Cinebench 2024 싱글 130을 기록 (128GB 행이라 RAM을 test_config에 명시; CPU 지표만 해당)
- Apple M5 Max 페이지에는 Mac Studio 행이 없음

### 후속 조치 30 — MacBook Air 15 M2 실측 (같은 날)

- Notebookcheck Apple M2 프로세서 페이지의 기기 행에서 MacBook Air 15 M2 Geekbench 6.7.1 싱글 2,593·멀티 10,093과 Cinebench 2024 싱글 121을 기록 (10코어 GPU·16GB 행; GPU 구성 일치, RAM 차이는 test_config에 명시)
- 같은 페이지와 MacBook Pro 13 M2 전용 리뷰(631003, 2022년)에서는 Air 13 M2·MacBook Pro 13 M2의 Geekbench 6.7 행을 찾지 못해 보류

### 후속 조치 31 — Mac mini M2 Metal 실측 (같은 날)

- Notebookcheck Mac mini M4 Pro 리뷰(946883)의 Geekbench 6.7 GPU Metal 차트 행에서 Mac Mini M2 Metal 45,946을 mac-mini-m2에, Mac Mini M4 Metal 57,948을 mac-mini-m4에 기록 (각 10코어 GPU 행). CPU 지표는 앞서 프로세서 페이지 행으로 기록됨. 차트 데이터베이스 행이라 측정일은 생략
- MacBook Pro 16 M4 Pro 리뷰(917793)·Air 15 M4 리뷰(976933)의 차트에는 M2 세대 Mac 행이 없어 해당 모델들은 보류

### 후속 조치 32 — MacBook Pro 14 M4 Pro·Air 15 M3 Metal 실측 (같은 날)

- 같은 Mac mini M4 Pro 리뷰(946883) Metal 차트에서 MacBook Pro 14 M4 Pro Entry(16코어 GPU) Metal 99,055를 mbp-14-m4-pro에, MacBook Air 15 M3(10코어 GPU) Metal 47,699를 mba-15-m3에 기록
- Air 15 M4 리뷰(976933)의 CPU 차트에는 Air 13·MacBook Pro 13·iMac 행이 없음

### 후속 조치 33 — MacBook Neo 실측 (같은 날)

- Notebookcheck MacBook Neo 전용 리뷰(1247679, 유닛 A18 Pro 5코어 GPU·8GB, 2026-03-14)에서 Geekbench 6.7 싱글 3,589·멀티 9,140·Metal 31,469와 Cinebench 2024 싱글 147을 기록 (데이터 항목과 정확히 일치)
- iPhone 16 Pro·17 Pro 리뷰 차트에는 구형 iPhone 행이 없고, iPad Air M4 전용 리뷰는 찾지 못해 보류

### 후속 조치 34 — iPad Air 13 M4 실측 (같은 날)

- Notebookcheck iPad Air 13 M4 2026 전용 리뷰(1279201, 유닛 M4 8코어 CPU·9코어 GPU·12GB, 2026-04-22)에서 Geekbench 6.7 싱글 3,700·멀티 13,987을 기록 (데이터 항목과 일치)
- MacBook Air 13 M4 리뷰(1002534)의 차트에는 M2 행이 없음

### 후속 조치 35 — iPad Air 11 M4 실측 (같은 날)

- Notebookcheck iPad Air 11 M4 2026 전용 리뷰(1270301, 유닛 M4 8코어 CPU·9코어 GPU·12GB, 2026-04-12)에서 Geekbench 6.7 싱글 3,735·멀티 13,494를 기록 (데이터 항목과 일치)
- iMac M4 전용 리뷰는 찾지 못해 보류

### 후속 조치 36 — iPad mini(A17 Pro) 실측 (같은 날)

- Notebookcheck iPad mini 7 (2024) 전용 리뷰(930558, 유닛 A17 Pro 5코어 GPU·8GB, 2024-12-14)에서 Geekbench 6.7 싱글 2,989·멀티 7,452를 기록 (데이터 항목과 일치)
- iPad Air M2 전용 리뷰는 찾지 못해 Air 11/13 M2는 보류

### 후속 조치 37 — iPad Air 11 M2 실측 (같은 날)

- Notebookcheck iPad Air 11 2025(M3) 리뷰(994477)의 Geekbench 6.7 비교 차트 행에서 iPad Air 11 2024(M2) 싱글 2,587·멀티 10,085를 기록 (M2 10코어 GPU·8GB 행). 차트 데이터베이스 행이라 측정일은 생략
- iPad Air 13 M2 행은 Air 13 M4 리뷰 차트에도 없어 보류 (같은 차트의 Air 13 M3 행 2,994/11,752는 앞서 M3 프로세서 페이지 행과 일치해 교차 검증됨)

### 후속 조치 38 — iPad Air 13 M2 실측 (같은 날)

- Notebookcheck iPad Air 13 2025(M3) 리뷰(988087)의 Geekbench 6.7 비교 차트 행에서 iPad Air 13 2024(M2) 싱글 2,605·멀티 10,120을 기록 (M2 10코어 GPU·8GB 행). 차트 데이터베이스 행이라 측정일은 생략
- iPad Pro 11 M4 전용 리뷰는 찾지 못해 Pro M1/M2 행은 보류

### 후속 조치 39 — iPad Pro 11 M4 실측 (같은 날)

- Notebookcheck Apple M4(9코어) 프로세서 페이지의 Geekbench 6.7.1 기기 행에서 iPad Pro 11 2024 싱글 3,662·멀티 13,350을 기록 (9코어 CPU·10코어 GPU·8GB, 기본 항목과 일치)
- iPad Pro 11 2024 리뷰(842302)의 차트에는 M1/M2 행이 없음

### 후속 조치 40 — 남은 Mac/iPad 행 부재 확인 (같은 날)

- Apple M3 프로세서 페이지에 iMac 행이 없고, MacBook Pro 16 M5 Pro(1245523)·M4 Max(929593) 리뷰 차트에 M2 Pro/Max 행이 없으며, Mac Studio M1 Max 리뷰(628537) 차트에 Mac mini M1 행이 없어 보류
- iPad Pro 13 2024 리뷰(863481) 차트 행(3,715/14,690)은 스펙 표기가 없는 10코어 유닛 행이라 기본 9코어 항목에는 기록하지 않음. iPad Air 13 M4 리뷰 차트에 iPad Pro 행이 없고, Mac mini M5 Pro 전용 리뷰도 찾지 못함

### 후속 조치 41 — iPad(A16) 실측 (같은 날)

- Notebookcheck iPad 11 (2025) 전용 리뷰(1006011, 유닛 A16 GPU 4코어·6GB, 2025-04-29)에서 Geekbench 6.7 싱글 2,566·멀티 5,939를 기록 (데이터 항목과 일치)
- iPhone 18 Pro Max는 A20 Pro 프로세서 페이지와 전용 리뷰에서 행을 찾지 못했고, iPad mini A20 Pro 전용 리뷰도 찾지 못해 보류

### 후속 조치 42 — 구형 iPhone/Mac 행 부재 확인 (같은 날)

- iPhone 16e 리뷰(1009234) 차트에 iPhone SE·12·13 행이 없고, MacBook Pro 14 M3 Pro 리뷰(779538) 차트에 MacBook Pro 13 행이 없으며, iPad 11 (2025) 리뷰(1006011) 차트에 iPad 10세대 행이 없어 보류
- Mac Studio M2 Max 전용 리뷰는 찾지 못함. 남은 미측정 모델은 대부분 6.7 이전 버전 데이터나 최대 구성 행만 존재하는 경우임

### 후속 조치 43 — MacBook Pro 16 M3 Pro 리뷰·Mac mini M5 Pro 리뷰 부재 확인 (같은 날)

- MacBook Pro 16 M3 Pro 전용 리뷰와 Mac mini M5 Pro 전용 리뷰를 DuckDuckGo·Google 검색에서 찾지 못해, M2 Pro/Max 행과 Mac mini M5 Pro 실측은 보류

### 후속 조치 44 — iPad Pro M5 9코어 행 귀속 불명·Studio M4 행 부재 (같은 날)

- Apple M5(9코어) 프로세서 페이지에 'iPad Pro M5' 9코어 행(싱글 4,133·멀티 15,437)이 있으나 11인치/13인치 구분이 없어 어느 항목에도 귀속하지 않음. M5(10코어) 페이지에는 iPad Pro 13 행이 없음
- Apple M4 Max(14코어) 페이지에 Mac Studio 행이 없어 보류

### 후속 조치 45 — iPad Pro M5 행 귀속 재확인·Duo/Pro 리뷰 부재 (같은 날)

- Apple M5(9코어) 페이지의 'iPad Pro M5' 행 링크는 칩/GPU 페이지만 가리켜 11인치/13인치 귀속 정보를 주지 않음을 확인 (보류 유지)
- iPhone Duo 관련 Notebookcheck 페이지는 랩 리뷰가 아닌 뉴스 기사(1430224)뿐이고, iPad Pro 11 M5 전용 리뷰도 찾지 못해 보류

### 후속 조치 46 — iPad mini A20 Pro·Mac Studio M5 Ultra 행 부재 확인 (같은 날)

- Apple A20 Pro 5코어 프로세서 페이지에 iPad mini 행이 없고, Apple M5 Ultra 프로세서 페이지(1445843)에도 Mac Studio 행이 없어 보류
- iPad Pro 11 (2025, M5) 전용 리뷰도 찾지 못함

### 후속 조치 47 — Air 13 M5 리뷰 교차 검증·Metal 보류 (같은 날)

- MacBook Air 13 M5 전용 리뷰(1242707)의 Geekbench 6.7 싱글 4,185·멀티 17,072, Cinebench 2024 싱글 200이 M5 프로세서 페이지 행으로 이미 기록한 값과 일치함을 확인 (신규 기록 없음)
- 같은 리뷰의 GPU 차트는 Metal/OpenCL 두 행이 합쳐진 형태라 구분이 모호해 Metal은 보류 (Air 15 M5와 동일한 기준). MacBook Pro 14 M5 전용 리뷰는 찾지 못함

### 후속 조치 48 — iPad Pro 13 M4 리뷰 차트 교차 검증·나머지 부재 확인 (같은 날)

- iPad Pro 13 2024 리뷰(863481) 차트의 iPad Pro 11 2024 행(3,662/13,350)이 M4 프로세서 페이지 행으로 이미 기록한 값과 일치함을 확인 (신규 기록 없음). 같은 차트에 M1/M2 행은 없음
- MacBook Pro 16 M3 Max 리뷰(766414) 차트에 M2 Pro/Max 행이 없고, iPad Pro 13 M5 전용 리뷰는 찾지 못함. Mac Studio M2 Ultra 리뷰 탐색 중 브라우저 연결이 끊겨 중단

### 후속 조치 49 — Mac Studio M2 Ultra·iMac M6·iPad Pro 13 M5 리뷰 부재 확인 (같은 날)

- Mac Studio M2 Ultra와 iMac M6 전용 리뷰는 찾지 못했고, iPad Pro 13 (2025)는 리뷰 컬렉션 페이지만 확인돼 보류

### 후속 조치 50 — iPad Pro M5 리뷰 확인·보류 (같은 날)

- iPad Pro 11 M5 전용 리뷰(1143628)를 찾았으나 유닛은 10코어 CPU·16GB라 기본 9코어 항목에는 기록하지 않음. 같은 차트의 iPad Pro 11 2024(9코어) 행 3,662/13,350은 이미 기록한 값과 일치
- 차트에 M1/M2 행은 없음

### 후속 조치 51 — Mac mini M5 Pro 리뷰 부재 재확인 (같은 날)

- Google 검색에서도 Mac mini M5 Pro 전용 Notebookcheck 리뷰는 찾지 못했고, Mac mini 2026(M6) 리뷰만 확인됨 (mac-mini-m6 실측은 기존 기록 유지)

### 후속 조치 52 — Mac Studio M2 Ultra·iMac M4 리뷰 부재 재확인 (같은 날)

- Google 검색에서도 Mac Studio M2 Ultra의 Notebookcheck 리뷰는 나타나지 않고(YouTube 리뷰만 확인), iMac M4의 Notebookcheck 리뷰도 나타나지 않아 보류

### 후속 조치 53 — iPhone 17e 리뷰 차트 확인·구형 행 부재 (같은 날)

- iPhone 17e 전용 리뷰(1260530)를 찾았으나 차트에 iPhone SE·12·13 행이 없고, iPad 11 (2025) 리뷰(1006011) 차트에도 iPad 9·10세대 행이 없어 보류

### 후속 조치 54 — Mac Studio M2 Ultra 리뷰 부재·M2 Max 리뷰 차트 확인 (같은 날)

- Mac Studio M2 Ultra의 Notebookcheck 랩 리뷰는 찾지 못했고 관련 페이지는 뉴스뿐임. Mac Studio 2023 리뷰(752807, M2 Max 유닛)에는 Geekbench 6.7/Cinebench 2024 차트가 없어 Metal은 보류

### 후속 조치 55 — MacBook Pro 13·iPad 10세대 행 부재 확인 (같은 날)

- MacBook Pro 14 M4 리뷰(923443) 차트에 MacBook Pro 13 행이 없고, iPad Air 11 M4 리뷰(1270301) 차트에도 iPad 10세대 행이 없어 보류

### 후속 조치 56 — iMac M4 리뷰 부재 재확인 (같은 날)

- Google 검색에서도 iMac M4의 Notebookcheck 리뷰는 나타나지 않음 (검색어가 Mac M4 리뷰로 교정될 정도). iMac M1/M3 행도 각 프로세서 페이지에서 찾지 못해 보류

### 후속 조치 57 — Ultra/Max 프로세서 페이지 Metal 표 부재 확인 (같은 날)

- Apple M2 Ultra·M4 Max(14코어)·M2 Max 프로세서 페이지에는 CPU 표만 있고 Metal 표가 없어, 해당 모델들의 Metal 지표는 보류

### 후속 조치 58 — 구형 iPhone·iPad 10세대 행 부재 확인 (같은 날)

- iPhone 16 Pro 리뷰(899301) 차트에 iPhone 12·13 행이 없고, iPad Air 11 M3 리뷰(994477) 차트에도 iPad 10세대 행이 없어 보류

### 후속 조치 59 — M5 Max Metal 표·Air 13 M2 행 부재 확인 (같은 날)

- Apple M5 Max 프로세서 페이지에 Metal 표가 없고, MacBook Air 15 M3 리뷰(811701) 차트에도 MacBook Air 13 M2 행이 없어 보류

### 후속 조치 60 — Mac 프로세서 페이지 Metal 표 부재 확인 (같은 날)

- Apple M3 Pro(11코어)·M2 프로세서 페이지에도 Metal 표가 없어, MacBook Pro 14 M3 Pro와 MacBook Air 15 M2의 Metal 지표는 보류 (Mac 프로세서 페이지는 CPU 표만 제공)

### 후속 조치 61 — Air 13 M3·MacBook Pro 14 M3 리뷰 교차 검증·Metal 보류 (같은 날)

- Air 13 M3 리뷰(811129)의 CPU 값(3,026/12,034, Cinebench 싱글 141)과 MacBook Pro 14 M3 리뷰(765661)의 값(3,099/11,966, 140)이 이미 기록한 값과 일치함을 확인
- 두 리뷰 모두 GPU 차트가 Metal/OpenCL 합쳐진 형태라 Metal은 보류 (기존 Air M5 계열과 동일한 기준)

### 후속 조치 62 — MacBook Pro 16 M5 Pro 리뷰 교차 검증·Metal 보류 (같은 날)

- MacBook Pro 16 M5 Pro 리뷰(1245523)의 CPU 값(4,295/28,436, Cinebench 싱글 201)이 이미 기록한 값과 일치함을 확인. GPU 차트는 Metal/OpenCL 합쳐진 형태(137,187/88,251)라 Metal은 보류
- MacBook Pro 14 M5 Pro 전용 리뷰는 찾지 못했고 컬렉션 페이지만 확인됨

### 후속 조치 63 — 결합형 GPU 차트 순서 불일치 확인·Metal 보류 유지 (같은 날)

- MacBook Pro 14 M4 리뷰(923443)의 결합형 Geekbench 차트에서는 OpenCL로 보이는 행(38,291)이 먼저 오고 Metal로 보이는 행(57,998)이 뒤에 와, 리뷰마다 행 순서가 일정하지 않음을 확인. 합쳐진 차트에서는 Metal 귀속이 불가능해 기존 보류 기준을 유지
- iPad Pro 11 2024 리뷰(842302)에는 CPU 차트만 있음

### 후속 조치 64 — MacBook Pro 14 M4 Metal 실측 (같은 날)

- MacBook Air 15 M4 리뷰(976933)의 명시적 'Geekbench 6.7 / GPU Metal' 차트 행에서 MacBook Pro 14 2024 M4(10코어 GPU) Metal 57,998을 기록. 같은 차트의 Air 15 M3 행(47,699)은 이미 기록한 값과 일치
- MacBook Pro 16 M4 Pro 리뷰(917793)에는 명시적 Metal 차트 없이 결합형 차트만 있어 보류

### 후속 조치 64 — iPad Pro 13 M5 리뷰 부재 확인 (같은 날)

- iPad Pro 13 (2025, M5)의 Notebookcheck 전용 리뷰는 찾지 못했고 리뷰 컬렉션 페이지만 확인됨. iPad Pro 11 M5 리뷰(1143628)는 10코어 유닛이라 기본 항목 보류 유지

### 후속 조치 65 — Mac mini M5 Pro 리뷰 부재 재확인 (같은 날)

- Google 검색 스냅샷 전수 확인에서도 Mac mini M5 Pro 전용 Notebookcheck 리뷰는 나타나지 않고 Mac mini 2026(M6) 리뷰만 확인됨

### 후속 조치 66 — Mac Studio M4 Max 리뷰 부재·iMac M6 유닛 불일치 확인 (같은 날)

- Mac Studio M4 Max의 Notebookcheck 리뷰는 Google 검색에서도 나타나지 않음
- iMac 2026(M6) 전용 리뷰(1466618)를 찾았으나 유닛은 12코어 GPU·32GB라 기본 항목(10코어·16GB)과 달라 보류. 같은 리뷰 차트에 iMac M3/M4 행도 없음

### 후속 조치 67 — MacBook Pro 13·구형 Mac mini 행 부재 확인 (같은 날)

- MacBook Air 13 M5 리뷰(1242707) 차트에 MacBook Pro 13 행이 없고, Mac mini 2026 리뷰(1401148) 차트에도 Mac mini M1/M2 Pro 행이 없어 보류

### 후속 조치 68 — Cinebench 표 부재 확인 (같은 날)

- Apple M4 Max(14코어)·M2 Pro(10코어) 프로세서 페이지에도 해당 기기의 Cinebench 2024 행이 없어, MacBook Pro 14 M4 Max·M2 Pro의 Cinebench 지표는 보류

### 후속 조치 69 — M1 Ultra Metal 표·M2 Max Cinebench 표 부재 확인 (같은 날)

- Apple M1 Ultra 프로세서 페이지에 Metal 표가 없고, M2 Max 프로세서 페이지에도 Mac Studio의 Cinebench 2024 행이 없어 보류

### 후속 조치 70 — M3 Max 페이지 Metal·Cinebench 표 부재 확인 (같은 날)

- Apple M3 Max(14코어) 프로세서 페이지에도 MacBook Pro 14의 Metal·Cinebench 2024 행이 없어 보류

### 후속 조치 71 — GSMArena 스펙 페이지 직접 대조 개시: iPhone 16 Plus (같은 날)

- 검색 결과 페이지(results.php3)는 Turnstile에 막히지만, 스펙 페이지 직접 URL(apple_iphone_16_plus-13316.php)은 챌린지 없이 열려 GSMArena 스펙 표를 1:1로 추출·대조함
- 대조 결과 저장 필드 전부 일치: 크기 160.9×77.8×7.8mm, 무게 199g, 화면 6.7인치, 칩 A18(5코어 GPU), RAM 8GB, 저장용량 128/256/512GB, 색상 5종, IP68(6m·30분), USB-C 2.0, 전화 없음(망원 미지원)
- 의도적 차이(오류 아님): 배터리 mAh는 GSMArena 4,674이나 Apple 비공개 정책으로 미측정 유지, 가격은 GSMArena 현행가($436.99) vs 데이터 출시가(US$899), 모델번호(A3290/iPhone17,4)는 식별자 미지원 방침(B-03)

### 후속 조치 72 — iPhone 16 Plus 배터리 용량 수정 (같은 날, 사용자 지시)

- 사용자 지시에 따라 iPhone 16 Plus의 배터리 용량(mAh)을 GSMArena 스펙 페이지 출처로 4,674로 기록 (Apple은 mAh를 공식 문서화하지 않으므로 GSMArena를 출처로 명시). 가격은 출시가 정책 유지, 모델번호 식별자는 미지원 방침 유지

### 후속 조치 73 — 전 iPhone 배터리 용량 채움 (같은 날, 사용자 지시)

- 사용자 지시에 따라 iPhone 전 모델(31종)의 배터리 용량(mAh)을 GSMArena 스펙 페이지 출처로 기록. 시장별 버전이 다른 모델(iPhone 17 Pro/Pro Max, 18 Pro/Pro Max)은 Nano SIM 모델 값을 기록하고 eSIM 전용 모델 값을 test_config에 병기

## 7. 잔여 백로그

| ID | 항목 |
| --- | --- |
| B-01 | 크기/무게·방수 필드: 전수 완료 (Duo 크기는 폴딩 표기 혼재로 의도적 제외) |
| B-02 | 마감: 전수 완료 (105/105) |
| B-03 | 식별자 검색 구현 완료 (모델번호 Axxxx·EMC는 데이터에 없어 미지원) |
| B-04 | iPhone SE(2/3세대) 공식 스펙 페이지 확정 후 추가 |
| B-05 | 용량별 가격 (현재 모델당 시작가 1개) |
| B-06 | 가격 메모 보강 완료 (뉴스룸 시작가만 명시된 티어 10건에 price_note, 나머지 12건은 뉴스룸으로 출처 교체). Mac Pro 타워/랙 변형 가격은 타워 기준 단일 표기 유지 |
| B-07 | 실측(벤치마크) 데이터 수집 정책 결정 |
| B-08 | Mac Pro 타워/랙 변형은 단일 모델($6,999)로만 표기 중 |
