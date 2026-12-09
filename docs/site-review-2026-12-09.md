# HonestFruit 사이트 전반 검토 보고서 (2026-12-09)

기준: `main` @ `cc89749` + 본 검토 중 수정분. 계획: `~/.opencode/plan/site-review-plan.md`.
방법: 정적 검증, 링크 생존 검사(190 URL), 공식 스펙 표본 대조, 로컬 프리뷰 + Playwright(스크린샷·axe·키보드·반응형), 토큰 대비 계산.

## 요약

- 자동 검증: `check` 0건, `test` 12개 통과, `validate:data` 통과(경고 14건), `npm audit` 0건
- axe 위반: 홈·비교 모두 **0건** (color-contrast `incomplete`는 토큰 계산으로 전 쌍 통과 확인, 아래 참조)
- 이번 라운드 수정: 죽은 공식 링크 1건 교체, `aria-label` 금지 속성 제거, 링크 밑줄 추가, CSP 적용, 320px 가로 오버플로 수정

## Phase 1 — 자동 점검

### 링크 생존 (출처+가격 URL 190개 고유)

- 189개 정상(2xx), 403/타임아웃 0건
- **죽은 링크 1건 발견·수정**: iPhone 14 Pro 뉴스룸 슬러그 오류
  (`apple-unveils-...` 404 → `apple-debuts-...` 200, 공식 페이지에서 $999/$1,099 가격 직접 확인)
- 대상: `iphone-14-pro`, `iphone-14-pro-max`의 sources 2건 + 가격 출처 2건

### 빌드 산출물 (`dist`, 약 20MB)

| 종류 | 개수 | 크기 |
| --- | --- | --- |
| OG PNG (기본쌍 127 + 기본 1) | 128 | 7.85 MB |
| 제품 이미지 JPG | 94 | 7.17 MB |
| 소스맵 (.map) | 10 | 2.05 MB |
| 워커 번들 (.mjs) | 13 | 0.98 MB |
| CSS | 1 | 0.03 MB |

- S3: 소스맵 2.05MB가 빌드 산출물에 포함됨. 업로드 제외 가능 여부 확인 권장.
- OG PNG 127개가 정적 자산으로 배포됨 (생성 비용은 빌드 시, 전송은 캐시 정적 자산).

## Phase 2 — 데이터 사실 검증

### 기계 대조 (전수)

- 스키마·식별자 스냅샷·요약 드리프트 검사 통과 (Mac 대역폭/배터리/GPU 요약값 전수 일치)

### 공식 스펙 표본 대조 (서버 렌더링 공식 페이지 3종)

| 모델 | 공식 출처 | 대조 항목 | 결과 |
| --- | --- | --- | --- |
| MacBook Pro 14 M5 Pro | support.apple.com/126318 | 307GB/s, 72.4Wh, Thunderbolt 5, 24GB, Wi-Fi 7 (802.11be) | 전부 일치 |
| MacBook Air 13 M5 | support.apple.com/126320 | 153GB/s, 53.8Wh, Wi-Fi 7 | 전부 일치 |
| Mac mini M6 | support.apple.com/128108 | 153GB/s, Wi-Fi 7, $899 | 전부 일치 |

- JS 렌더링 페이지(iPhone/iPad/Watch 공식 스펙)는 curl/렌더링 텍스트에서 modem·RAM 명칭을 찾지 못함 → **불일치로 단정하지 않고 확인 보류**로 기록.
  단, S3 관찰: iPhone의 `modem`, iPad/iPhone의 `ram_gb`는 인용된 Apple 스펙 페이지 본문에 명칭이 없는 항목이라, 출처 목록에 식별 페이지/FCC 등 근거를 보강하는 편이 좋음 (필드 단위 출처가 스키마에 없음).

### 가격

- 121건 전량 US/USD/launch. 120건 apple.com, 1건 Ars Technica(`mbp-14-m4-max`)
- Ars Technica 건은 공식 뉴스룸 Pricing 섹션에 14인치 M4 Max 시작가가 없음을 직접 확인 — 기존 사유 주석이 정확하므로 유지 확정

### 단종/현행

- 경고 14건 = 출시일 미확인 5종(매직 액세서리) + 같은 슬롯 후속 없이 2년 초과 9종
- 개별 단종일을 확인 없이 추정해 넣지 않음 (원칙 유지). 후속 작업으로 공식 단종 발표 대조 필요

### 실측(measured)

- 전체 54개 노드만 존재(노트북 배터리 Wh·어댑터 W). 벤치마크 730건 전량 미측정
- 값을 새로 채우려면 동일 도구·구성·버전의 1차 출처가 모델별로 필요해 별도 데이터 작업으로 분리 (미결정)

## Phase 3 — 코드·아키텍처

- `catalog.ts`: 호출부 서브라인업 타입 검사 적용 완료. 내부 단언 1곳과 사후 mutation(가격 출처 교체·칩명 수정)은 잔존 — 런타임 `DeviceSchema.parse`가 최종 방어선
- `models.ts` 4,700줄 단일 파일: 그룹별 분리가 이루지면 충돌·리뷰 부담 감소 (S2 권고, 본 라운드 미실시)
- `fetch-images.mjs`: 현재 빌드 산출물(`dist/client/models.json`) 경로와 일치함을 확인, `npm run fetch:images`로 등록 완료. 기존 이미지를 덮어쓰므로 실행 전 확인 필요
- 미사용 스키마 필드(S3 결정 보류): `capabilities`(사용 0), CTO 업그레이드 배열(전량 빈 배열), `price_history`(사용 0)
- API: `/models.json`, `/version.json`, `/sitemap.xml`(128 URL), `/robots.txt` 정상 응답 확인

## Phase 4 — UX·접근성 실측

### axe (로컬 프리뷰, 라이트 스킴)

- 홈: 위반 0건, incomplete `color-contrast` 102건
- 비교: 위반 0건, incomplete `aria-prohibited-attr` 1건, `link-in-text-block` 1건, `color-contrast` 85건
- `color-contrast` incomplete는 그라디언트 배경 위 텍스트를 자동 판정할 수 없어 발생 — 토큰 쌍 직접 계산으로 해소:

| 쌍 | 다크 | 라이트 | 기준 |
| --- | --- | --- | --- |
| 본문 ink/canvas | 16.61 | 14.14 | 4.5 |
| ink-faint/canvas (최소) | 6.05 | 5.34 | 4.5 |
| ink-subtle/canvas | 7.63 | 5.41 | 4.5 |
| source·reason ink/shell | 6.57 / 5.99 | 6.34 / 6.34 | 4.5 |
| accent-text/canvas | 11.88 | 5.82 | 4.5 |
| verdict-note/verdict-to | 6.56 | 6.59 | 4.5 |
| focus ring/canvas | 13.32 | 5.82 | 3.0 |
| control border/canvas | 3.92 | 3.18 | 3.0 |

→ 전 쌍 통과 (라이트 control-border 3.18이 최소 마진).

### 수정한 접근성 이슈

1. `.compare-bar`의 `aria-label`(div에 붙어 AT가 무시) 제거
2. `.source`, `.debunk-card a`, `.flag-foot a`에 밑줄 추가 (색만으로 구분하던 링크) — computed style로 적용 확인

### 인터랙션·키보드

- 첫 Tab = 건너뛰기 링크 확인
- 홈 검색 "M5 Pro" → 3종 표시, 건수·지우기 버튼·탭 숨김 동작, 지우면 146종 원복
- 스크린리더 실기(NVDA/VoiceOver) 순회는 본 환경에서 미실시 — 구조는 `role="status"`·시맨틱 table로 마련됨을 확인하는 데 그침

### 반응형

- 1440/768/375px: 홈·비교 모두 가로 오버플로 없음
- 320px: **오버플로 발견·수정** (`body{min-width:320px}` 제거 → scrollWidth=clientWidth)
- 200% 폰트 확대: 오버플로 없음. 비교 375px 스티키 바 높이 96px

스크린샷: `.playwright-mcp/` (gitignore됨) — home-1440, compare-1440, home-375, compare-375

## Phase 5 — 성능·보안·SEO

- 보안 헤더 3종(nosniff/referrer/permissions) 적용 확인됨 (curl 실측)
- **CSP 적용·검증 완료**: `default-src 'self'`, 스크립트는 self+unsafe-inline+yunyun.page,
  스타일/폰트는 jsdelivr, 이미지는 self+data/blob+yunyun.page 패밀리, `object-src 'none'`, `frame-ancestors 'self'`
  - 브라우저 콘솔에 CSP 위반 없음. CSP가 실제로 걸리는 것은 외부 모듈 로딩 차단으로 확인
  - 남은 콘솔 오류 2건은 기존 허브 연동 문제: `nav.js`가 이 origin에서 `/projects.json`을 받아 404 (S3, 허브 스크립트 측 이슈), intel 서브도메인 favicon DNS (로컬 환경)
- SEO: 사이트맵 128 URL, 무효 쌍 URL은 302 홈 리다이렉트 (404 전환 여부는 S3 결정 사항)
- 배포: `wrangler.jsonc`에 커스텀 도메인 라우팅 없음 — 도메인 연결은 Cloudflare 대시보드 관리로 보이며 저장소에 기록이 없음 (문서화 권고)

## Phase 6 — 잔여 백로그

| ID | 심각도 | 항목 |
| --- | --- | --- |
| R-01 | S2 | 벤치마크 등 실측 데이터 수집 정책 결정 (수집 vs 카피 조정) |
| R-02 | S2 | `models.ts` 그룹별 파일 분리 |
| R-03 | S3 | 단종일 14건 애매 항목 공식 대조 |
| R-04 | S3 | iPhone modem·RAM 등 Apple 스펙 본문에 없는 필드의 근거 출처 보강 |
| R-05 | S3 | 소스맵 2.05MB 배포 제외 검토 |
| R-06 | S3 | 허브 `nav.js`의 `/projects.json` 404 (외부 스크립트 이슈) |
| R-07 | S3 | 무효 쌍 URL 302 → 404 전환 검토 |
| R-08 | S3 | 미사용 스키마 필드 유지/제거 결정, `setup-node` 액션 메이저 업데이트 검토 |
| R-09 | S3 | 스크린리더 실기 순회 (NVDA/VoiceOver) |
