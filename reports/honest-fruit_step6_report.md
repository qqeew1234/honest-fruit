# [honest-fruit] Step 6 검수 리포트: 오픈 직후 운영(Production) 검증

- **운영 상태 판정:** Degraded (부분 이상 — 핫픽스 필요; 롤백 사유는 아님)
- **검증 시각:** `2026-12-17 23:56 ~ 2026-12-18 00:10 KST` (HTTP 14:56 UTC 기준)
- **대상 도메인:** `https://honestfruit.yunyun.page`
- **저장 파일:** `reports/honest-fruit_step6_report.md`
- **요약:** Blocker 0, Major 1, Minor 2, 확인 불가 4. 핵심 페이지·API·정적 자산이 전부 200이고, http→https 301, TLS 1.3 인증서 유효(만료 2027-03-03), noindex 없음, 196개 모델·192개 사이트맵 URL이 운영 도메인으로 정상 서빙됩니다. 다만 CSP가 자체 인라인 테마 초기화 스크립트를 차단하는 콘솔 위반이 운영에서 재현되어, 라이트 모드 사용자의 테마 초기화가 실패합니다. `www` 호스트는 DNS가 없습니다.

## 검수 컨텍스트

| 항목 | 값 | 근거 |
| :--- | :--- | :--- |
| 프로젝트명 | honest-fruit | `package.json:2` |
| 운영 도메인 | `https://honestfruit.yunyun.page` | `astro.config.mjs:6`, `wrangler.jsonc:11-13` |
| 구 URL → 신 URL 목록 | **N/A** — 리다이렉트 매핑 문서/이전 URL 목록 없음 | — |
| 핵심 점검 페이지 | `/`, `/compare/mbp-14-m5-vs-mbp-14-m4`, `/methodology`, `/robots.txt`, `/sitemap.xml`, `/models.json`, `/version.json` | `src/pages/*` |
| 운영 스모크 테스트 계정 | **N/A** — 계정 시스템 없음 | — |
| 모니터링/로그 대시보드 | 접근 불가(에이전트 권한 없음) — `wrangler.jsonc:15-18` observability만 코드로 확인 | `wrangler.jsonc` |

## 1. 엔드포인트 및 리다이렉트 점검 결과

| URL | 기대 결과 | 실제 HTTP 상태 / 최종 URL | 응답 시간 | 판정 |
| :--- | :--- | :--- | :--- | :--- |
| `http://honestfruit.yunyun.page/` | 301 → https | 301 → `https://honestfruit.yunyun.page/` (단일 홉, 루프 없음) | 377ms | Pass |
| `https://honestfruit.yunyun.page/` | 200 | 200 | 274ms | Pass |
| `/compare/mbp-14-m5-vs-mbp-14-m4` | 200 | 200 | 803ms | Pass |
| `/methodology` | 200 | 200 | 252ms | Pass |
| `/robots.txt` | 200 | 200 — `Allow: /` + Sitemap 명시 | 236ms | Pass |
| `/sitemap.xml` | 200 | 200 — 192 URL, 운영 도메인만(스테이징 없음) | 277ms | Pass |
| `/models.json` | 200 | 200 — 196개 모델, checked_at 2026-12-04 | 913ms | Pass |
| `/version.json` | 200 | 200 — `{"version":"0e77fa1b"}` | 313ms | Pass |
| `/og-default.png`, `/favicon.svg` | 200 | 200 / 200 | 435 / 621ms | Pass |
| `/no-such-page` | 404 | 404 | 267ms | Pass |
| `/compare/nope-vs-mbp-14-m4` | 404 | 404 | 245ms | Pass |
| `/compare/mbp-14-m5-vs-mbp-14-m5` | 302 → 유효 기본쌍 | 302 → `/compare/mbp-14-m6-vs-mbp-14-m5` | 247ms | Pass |
| `https://www.honestfruit.yunyun.page/` | 301 → 비-www (정규화) | **DNS 미해석** (`ENOTFOUND`) | 29ms | Fail |
| TLS 인증서 | 유효·체인 정상 | TLS 1.3, Subject `CN=yunyun.page`, Issuer `Google Trust Services WE1`, 유효기간 2026-12-03 ~ **2027-03-03** | — | Pass |
| noindex 메타/헤더 | 없음 | 홈·비교 HTML 및 헤더에 noindex 없음 | — | Pass |

## 2. 발견된 운영 이상 및 결함

| ID | 심각도 | 영역 (도메인/기능/분석/에러율) | 관측 근거 (상태코드·로그·타임스탬프) | 즉시 조치 / 롤백 권고 |
| :--- | :--- | :--- | :--- | :--- |
| S6-01 | Major | 기능/보안(CSP) | headless Edge로 운영 페이지 로드 시 콘솔: `Executing inline script violates the following Content Security Policy directive 'script-src 'self' https://static.cloudflareinsights.com'… Either the 'unsafe-inline' keyword, a hash ('sha256-zqD9qoV848jNpOMKh6pHPTpiKbQ3BhojSKQ1gOrdBTo='), or a nonce … is required` (홈·비교 각 1건, 2026-12-17). 응답 CSP 헤더에 해시/nonce 없음. 차단된 스크립트는 `BaseLayout.astro:36-46`의 테마 초기화 스크립트(두 페이지 동일 해시). | 롤백 불필요. **핫픽스:** CSP에 해당 해시 추가 또는 테마 초기화를 외부 모듈로 이동 후 재배포, 콘솔 재검증. 토글 자체는 동작하므로 핵심 여정 중단은 없음. |
| S6-02 | Minor | 도메인 | `www.honestfruit.yunyun.page` → `getaddrinfo ENOTFOUND` (2026-12-17). 비-www 단일 도메인은 200으로 정상. | Cloudflare에 www → 비-www 301 리다이렉트(또는 DNS 레코드) 추가 검토. |
| S6-03 | Minor | 보안/관측 | 같은 콘솔에서 Cloudflare 엣지 주입 인라인 스크립트도 CSP로 차단: `window.__CF$cv$params={…}` (요청마다 해시 상이 — 페이지별 두 번째 위반). | Cloudflare 봇 관리/챌린지 스크립트 영향 여부를 대시보드에서 확인. 필요 시 Cloudflare 권장 CSP 처리 방식 적용. |

## 3. 후속 모니터링 항목 (오픈 후 24시간~1주)

- **Analytics 수집**: 운영 HTML에서 분석 비콘(`cloudflareinsights`/`beacon.min.js`, GA4 등)이 검출되지 않음. CSP에는 `static.cloudflareinsights.com`이 허용돼 있어 설정에 따라 수집 여부가 달라짐 → 대시보드 접근 불가로 **확인 불가**. 실시간 페이지뷰·이벤트 수집 여부를 운영자가 확인하고, 미수집이면 Cloudflare Web Analytics 활성화(또는 의도적 미수집임을 Known Issue로 명시).
- **에러율·p95 지연**: 응답 시간은 단일 샘플(236~913ms, 콜드)만 측정. 배포 전후 5xx 비율, 프론트엔드 예외, p95는 Cloudflare 관측 대시보드에서 확인 필요 → **확인 불가**.
- **Search Console**: 인덱싱·404 추이는 Console 접근이 필요해 **확인 불가**.
- CSP 핫픽스 배포 후: 콘솔 위반 0건, 테마 초기화(OS 라이트/저장값) 정상 동작 재검증.
- www 접속 불가·Cloudflare 주입 스크립트 차단(S6-02·S6-03) 추적.
- TLS 인증서 만료(2027-03-03) 전 자동 갱신 상태 확인.
- CS 유입 이슈·에러율 안정화 확인.

> 참고: 이번 검증은 읽기 전용 HTTP·headless 렌더링만 사용했으며, 운영 데이터를 생성·수정·삭제하지 않았습니다(정리할 레코드 없음).
