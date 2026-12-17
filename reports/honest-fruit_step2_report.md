# [honest-fruit] Step 2 검수 리포트: UI/UX·반응형·접근성

- **최종 판정:** Conditional Go
- **검수 대상:** `http://localhost:4321` (Astro dev) — `/`, `/compare/mbp-14-m5-vs-mbp-14-m4`, `/methodology`, `/404`
- **저장 파일:** `reports/honest-fruit_step2_report.md`
- **요약:** Blocker 0, Major 1, Minor 4, 확인 불가 5. headless 스크린샷(375/768/1440 등)에서 레이아웃 깨짐·가로 스크롤은 발견되지 않았고, 텍스트 명도 대비는 토큰 계산상 다크/라이트 전 쌍 WCAG AA를 통과합니다. 다만 홈 모델 카드(`<a>`)에 `aria-pressed`를 사용한 ARIA 오용 1건이 Major로 남아 조건부 Go로 판정합니다.

## 검수 컨텍스트

| 항목 | 값 | 근거 |
| :--- | :--- | :--- |
| 프로젝트명 | honest-fruit | `package.json:2` |
| 대상 URL / 로컬 서버 | `http://localhost:4321` | `astro dev --background` |
| 대상 프론트엔드 경로 | `src/` | `src/pages`, `src/components`, `src/layouts`, `src/scripts` |
| 검수 대상 페이지 | `/`, `/compare/[pair]`, `/methodology`, `/404` | `src/pages/*` |
| 디자인 토큰 참조 | `src/styles.css` ( :root 4-123, 라이트 553-617, 모바일 627-706, 인쇄 709-724 ) | 코드 |
| 다크 모드 | **지원** — OS 설정 기본 + 수동 토글 | `BaseLayout.astro:36-46, 79-83`, `scripts/theme.ts` |
| 렌더링 도구 | Playwright 미설치 → **headless Edge 스크린샷**(`--headless=new`)으로 대체. 브라우저 창은 열지 않음. 캡처는 `%TEMP%\opencode\shots\step2\` (저장소 밖) | 실행 로그 |

## 1. 결함 목록

| ID | 심각도 | 영역 | 위치 (`파일:라인` 또는 `URL·셀렉터`) | 근거 인용 | 재현 조건 / 개선 제안 |
| :--- | :--- | :--- | :--- | :--- | :--- |
| S2-01 | Major | 접근성(ARIA) | `src/pages/index.astro:146`, `src/scripts/home.ts:140` | 카드가 `<a class="home-link" ... aria-pressed="false">` 인데 클릭 시 `preventDefault()` 후 선택 토글(`aria-pressed` 갱신). `aria-pressed`는 `button` 역할 전용으로 `link` 역할에는 허용되지 않음(WCAG 4.1.2 이름·역할·값). | 홈 `/`에서 카드 클릭/Enter → 페이지 이동 없이 선택만 토글됨. 개선: `<button>` 또는 `role="button"` 시맨틱으로 전환하거나 `aria-pressed`를 제거하고 비교 독 갱신을 `aria-live`로 알림. |
| S2-02 | Minor | 접근성(ARIA) | `src/pages/index.astro:147`, `src/pages/compare/[pair].astro:181` | `<span class="home-link disabled" aria-disabled="true">`, `<span class="group-tab disabled" aria-disabled="true">` — `aria-disabled`는 generic(span) 역할에서 지원되지 않아 보조기술이 무시함. | 기본쌍이 없는 모델 카드/그룹 탭에서 재현. 개선: 시각 스타일만 유지하고 속성 제거 또는 `role="link"`+`aria-disabled` 구조로 변경. |
| S2-03 | Minor | 마크업(헤딩) | `src/pages/index.astro:136` | `<summary class="home-summary"> … <h2 id="home-…">…</h2> … </summary>` — `summary`의 콘텐츠 모델은 phrasing content라 `h2` 중첩은 HTML 명세 위반. | 홈 `/` 그룹 아코디언. 개선: 헤딩을 `summary` 밖으로 분리하거나 `span role="heading" aria-level` 사용 검토. |
| S2-04 | Minor | 접근성(가독성) | `src/styles.css:105` 외 14개 규칙(`227, 244, 245, 282, 297, 320, 323, 341, 435, 448, 464, 516, 517`) | `--text-micro: 11px` — 칩·배지·그룹 개수·로그 날짜 등 한국어 보조 텍스트에 사용. 권고 하한 12px 미달. | 확대 없이 읽기 어려울 수 있음. 개선: 12px로 상향하고 간격 재조정. |
| S2-05 | Minor | 접근성(비텍스트 대비) | `src/styles.css:87, 369` | 다크 모드 `--color-bar-lose-to(#6e7470)` vs `--color-bar-track(#353937)` 계산값 **2.45:1**(3:1 미달). 승자/패자 막대 간 대비도 다크 2.63:1, 라이트 1.94:1. 단, 막대는 `aria-hidden` 장식이고 수치 텍스트가 동일 정보를 제공하므로 WCAG AA 위반은 아님. | 비교 페이지 `/compare/...` 수치 차이 카드. 개선: 패자 막대에 패턴·끝점 마커 병행 또는 색 대비 강화. |

## 토큰 명도 대비 계산 결과 (다크 / 라이트)

| 쌍 | 다크 | 라이트 | 기준 | 결과 |
| :--- | :--- | :--- | :--- | :--- |
| ink / canvas | 15.12 | 12.27 | 4.5 | Pass |
| ink-muted / canvas | 9.78 | 6.82 | 4.5 | Pass |
| ink-subtle / canvas | 7.89 | 5.46 | 4.5 | Pass |
| ink-faint / canvas | 6.43 | 5.46 | 4.5 | Pass |
| accent-text / canvas | 10.18 | 6.52 | 4.5 | Pass |
| focus ring / canvas | 10.18 | 6.52 | 3.0 | Pass |
| control-border / canvas | 4.26 | 4.61 | 3.0 | Pass |
| verdict-note / verdict-to | 6.85 | 4.99 | 4.5 | Pass |
| source-ink / shell | 9.62 | 7.78 | 4.5 | Pass |
| reason-ink / card | 5.58 | 6.23 | 4.5 | Pass |
| danger / canvas | 10.45 | 6.07 | 4.5 | Pass |
| bar-win / track | 6.45 | 6.58 | 3.0 | Pass |
| bar-lose / track | **2.45** | 3.39 | 3.0 | 다크 Minor (S2-05) |

## 2. 영역별 통과 현황

| 검수 영역 | 결과 | 비고 |
| :--- | :--- | :--- |
| 반응형 및 가로 스크롤 | Pass | 375/768/1440px 홈·비교, 375px 측정 기준·404를 headless 캡처로 육안 확인 — 가로 오버플로·텍스트 겹침 없음. 667/1024/1280px 캡처도 보관. 200% 확대·실기기는 확인 불가. |
| 상태 UI (로딩/빈/에러) | Pass | 검색 빈 상태 `role="status"`(`index.astro:157`), 실측 대기 아코디언(`[pair].astro:352-361`), 공유 성공/실패 `role="status"`(`[pair].astro:240-241`), 업데이트 토스트(`version-toast.ts:8-29`). 비동기 콘텐츠 로딩 UI는 없어 N/A. |
| 콘텐츠·카피·이미지 alt | Pass | Lorem ipsum/TODO/임시 텍스트·하드코딩 테스트 링크 grep 결과 0건. 모든 `<img>`에 alt 존재 — 장식 아이콘은 `alt=""`+`aria-hidden`, 제품 이미지는 모델명 alt(`[pair].astro:304, 310`). 11px 텍스트는 S2-04. |
| WCAG AA 접근성 | Fail | S2-01 Major 1건(ARIA). 그 외: 페이지당 단일 `<h1>`, 헤딩 계층 h1→h2→h3 준수, skip link(`BaseLayout.astro:71`), `target="_blank"` 링크 전부 `rel` 보유, 폼 라벨 연결, 텍스트 대비 전 쌍 통과. 폼 검증 오류가 없어 `aria-invalid`/`aria-describedby`는 N/A. |

## 3. 확인 불가 항목 (Unverified)

- **라이트 테마 실제 렌더링**: headless 캡처는 다크 테마만 확인(라이트는 토큰 계산으로만 확인).
- **실기기(iOS Safari) 및 스크린리더(NVDA/VoiceOver) 순회**: 이 환경에서 실기기·SR 실행 불가.
- **200% 확대·리플로우, 강제 색상 모드(고대비)**: 자동 캡처로 확인하지 못함.
- **hover/active/focus-visible 상태의 실제 인터랙션**: CSS 규칙 존재는 확인했으나 실제 조작 검증은 미실시.
- **키보드 전용 태스크 플로우**: 정적 구조상 접근 가능하나 전체 플로우 실조작은 미확인.
