# [honest-fruit] Step 4 검수 리포트: 성능·호환성·SEO·보안

- **최종 판정:** Conditional Go
- **검수 기준:** `main @ a49e20c (+9b0cbb9 문서 커밋)` / `npm audit, npm run build, 정적 코드 분석, 운영 헤더·CDP 성능 측정`
- **저장 파일:** `reports/honest-fruit_step4_report.md`
- **요약:** Blocker 0, Major 1, Minor 5, 확인 불가 4. 하드코딩된 시크릿·인젝션 위험 코드·치명적 CVE는 없었고, Canonical/OG/타이틀 등 SEO 메타도 운영 도메인 기준으로 정상입니다. 다만 운영 CSP가 자체 인라인 테마 초기화 스크립트를 차단하는 설정 오류(Major)가 확인됐습니다.

## 검수 컨텍스트

| 항목 | 값 | 근거 |
| :--- | :--- | :--- |
| 대상 레포지토리 | `.` (Astro 7 + Cloudflare Workers) | `astro.config.mjs`, `wrangler.jsonc` |
| 대상 URL | 운영 `https://honestfruit.yunyun.page`, 로컬 dev `http://localhost:4321` | `astro.config.mjs:6-9` |
| 신뢰 경계 | 요청 바디·헤더·업로드 파일은 비신뢰 / 내부 데이터 모듈·정적 자산은 신뢰 | `src/middleware.ts`, `src/schemas/device.ts` |
| 실행 명령 | `npm audit --audit-level=high`, `npm run build`, 시크릿·인젝션 grep, 운영 CSP/헤더 확인, CDP 성능·콘솔 수집 | 실행 로그 |
| 적용 법규/정책 | 개인정보보호법 기준으로 고지 필요성 검토 (수집 기능 여부 확인) | `src/pages/*`, `src/components/SiteFooter.astro` |

## 1. 보안 및 비기능 결함 목록

| ID | 심각도 | 분류 (보안/성능/SEO/법무) | 위치 (`파일:라인`) | 원문 코드 인용 | 영향 / 공격·장애 경로 | 권고 조치 |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| S4-01 | Major | 보안(CSP 설정 오류) | `src/layouts/BaseLayout.astro:36-46`, `src/middleware.ts:8, 12-14` | `BaseLayout.astro:36` `<script is:inline>` … `document.documentElement.dataset.theme = saved === 'light' \|\| saved === 'dark' ? saved : (…)`. `middleware.ts:13` `"script-src 'self' https://static.cloudflareinsights.com"` (해시·nonce 없음). `middleware.ts:8` 주석: "인라인 이벤트 핸들러와 인라인 스크립트는 쓰지 않는다" — 실제 코드와 모순. | 운영 브라우저 콘솔에서 인라인 스크립트 차단 확인(`sha256-zqD9qoV848jNpOMKh6pHPTpiKbQ3BhojSKQ1gOrdBTo=`). 테마 초기화가 막혀 OS 라이트 설정·저장된 테마가 첫 페인트에 반영되지 않고 FOUC가 발생한다(토글 클릭 전까지 다크로 표시). | CSP에 테마 스크립트 해시를 추가하거나 외부 모듈/서버 설정으로 이동. 수정 후 운영 콘솔 재검증. |
| S4-02 | Minor | 보안(의존성) | `node_modules/css-what` ← `css-select` ← `svgo` ← `astro` | `npm audit`: `css-what 2.0.0 - 8.0.0  Severity: moderate … fix available via npm audit fix --force  Will install astro@5.15.9, which is a breaking change` | 빌드 타임 SVG 최적화 도구 체인의 moderate CVE 5건. Worker 런타임 코드에는 미노출. 강제 수정은 Astro 다운그레이드라 위험. | 상위 의존성(Astro) 업데이트로 해소될 때까지 추적. CI의 `--audit-level=high` 기준은 통과. |
| S4-03 | Minor | 성능 | `src/layouts/BaseLayout.astro:52-53` | `<link rel="preconnect" href="https://cdn.jsdelivr.net" crossorigin />` `<link rel="stylesheet" href="https://cdn.jsdelivr.net/gh/orioncactus/pretendard@v1.3.9/…min.css" />` | 서드파티 CDN의 렌더 블로킹 CSS(한국어 동적 서브셋 다수 @font-face). CDN 장애 시 폰트 폴백으로 전환되나 첫 렌더가 지연될 수 있음. `font-display: swap`과 폴백 스택은 확인됨. | 핵심 폰트 서브셋 `preload` 또는 자체 호스팅 검토. |
| S4-04 | Minor | SEO | `src/pages/404.astro:7` | `const canonicalUrl = new URL('/404', siteBase).href;` — 404 응답에 자기 자신을 canonical로 출력하고 `noindex`가 없음. | 검색엔진이 404 페이지를 정규 URL로 해석할 여지. | 404에는 canonical을 제거하거나 `meta name="robots" content="noindex"` 추가. |
| S4-05 | Minor | 법무 | `src/components/SiteFooter.astro:10-16` | 푸터에 독립 프로젝트 고지만 있고 개인정보처리방침·이용약관 링크가 없음. | 사이트는 계정·폼·쿠키 없이 읽기 전용이며 Cloudflare 웹 분석은 쿠키리스라 수집 기능은 없음 → 필수 고지로 단정하지 않음. 다만 접속 로그(IP)는 CDN에서 처리. | 간단한 개인정보 처리 고지 페이지를 두는 것을 권고. |
| S4-06 | Minor | 보안(헤더) | `src/middleware.ts:28-35` | 미들웨어는 `X-Content-Type-Options`, `Referrer-Policy`, `Permissions-Policy`, CSP만 설정하고 HSTS는 없음. 운영 응답에는 `strict-transport-security: max-age=15552000; includeSubDomains`가 Cloudflare 엣지에서 내려옴. | HSTS가 저장소가 아닌 대시보드 설정에 의존 → 설정이 사라지면 감지 불가. | Cloudflare 설정 의존성을 문서화하거나 미들웨어에서도 HSTS 추가. |

## 2. 실행한 스캔·측정 결과

| 도구/명령 | 결과 요약 | 비고 |
| :--- | :--- | :--- |
| `npm audit --audit-level=high` | moderate 5건, high/critical 0건 (CI 기준 통과) | S4-02 |
| `npm run build` | 성공(3.32s). dist 17.37MB / 357 files — PNG 192개 11.58MB(OG), JPG 119개 3.46MB, JSON 1.08MB(`models.json` 1.1MB), 서버 mjs 1.16MB, CSS 0.04MB, 클라이언트 JS 4개 ~0.01MB | `astro.config.mjs:41-47`(sourcemap off, assetsInlineLimit 0) |
| 시크릿 grep (`api_key/secret/token/password/sk-/ghp_/AKIA`) | `src/`에서 실제 시크릿 0건 — 매치는 "LLM 토큰"·CSS mask 등 문맥상 무관. `.env.example`은 `PUBLIC_SITE_URL`, `SITE_URL_STRICT` 키 이름만 | `.gitignore`에 `.env`, `.env.*`, `*.pem`, `*.key` 포함 |
| 인젝션 grep (`eval(`, `innerHTML`, `set:html`, `dangerouslySetInnerHTML`, `document.write`) | 0건 — 유일한 `exec(`는 정규식 `models.ts:123` `/^([A-Z]+)(\d+)$/.exec(...)` | Astro 기본 이스케이프 + `DeviceSchema.parse`(models.ts:43) 데이터 검증 |
| 인가/소유권 점검 | **N/A** — 보호 엔드포인트·서버 액션·사용자 데이터가 없는 공개 읽기 전용 사이트 | `src/pages/*` |
| 운영 보안 헤더 (https://honestfruit.yunyun.page) | CSP, HSTS, XCTO, Referrer-Policy, Permissions-Policy 존재. X-Frame-Options 없음 → CSP `frame-ancestors 'self'`로 대체됨 | middleware.ts:15-26 |
| CDP 성능 — 로컬 dev (headless Edge) | 홈: FCP 200ms, load 358ms, CLS 0 / 비교: FCP 296ms, load 322ms, CLS 0 | LCP 엔트리는 수집되지 않음(0) → 확인 불가 |
| CDP 성능 — 운영 (headless Edge) | 홈: TTFB 997ms, FCP 1404ms, load 1851ms, CLS 0 / 비교: TTFB 893ms, FCP 1032ms, load 1189ms, CLS 0 | 단일 샘플(콜드) — p95 아님 |
| SEO 메타 (4개 페이지 렌더 결과) | 페이지별 고유 `<title>`·description·단일 `<h1>`, canonical 전부 운영 도메인, OG(title/description/image)+twitter 카드 존재, sitemap 192 URL(운영 도메인만), robots.txt에 Sitemap 명시 | `BaseLayout.astro:54-68`, `sitemap.xml.ts`, `robots.txt.ts` |
| 이미지 크기 속성 | 비교 핵심 카드 `width="112" height="80"`(`[pair].astro:304,310`), 헤더 로고 32×32(`BaseLayout.astro:74,76`). 그룹 아이콘은 CSS로 고정 크기 지정 | CLS 0 측정과 일치 |

## 3. 확인 불가 항목 (Unverified)

- **Core Web Vitals 실측(LCP·INP)**: LCP 엔트리 수집 실패, INP는 실제 사용자 상호작용 필요 → Lighthouse/필드 데이터로 별도 확인 필요.
- **운영 부하·p95 지연**: 단일 요청 샘플만 측정(236~913ms), 부하 테스트 미실행.
- **SSL 인증서 실환경 확인**: Step 6에서 수행(TLS 1.3, 만료 2027-03-03 정상) — 이 리포트 작성 시점 기준 확인 불가 항목은 아님.
- **브라우저 호환성 매트릭스**: 문서화된 지원 정책이 없어 최신 Chromium 계열(Edge)만 실측.
