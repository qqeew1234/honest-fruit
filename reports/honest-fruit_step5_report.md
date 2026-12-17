# [honest-fruit] Step 5 검수 리포트: 배포 전 최종 점검 (Pre-Flight)

- **최종 배포 판정:** Conditional Go
- **대상 릴리즈:** `main @ a49e20c (+9b0cbb9)` — 릴리즈 태그 없음
- **저장 파일:** `reports/honest-fruit_step5_report.md`
- **요약:** Blocker 0, Major 3, Minor 2, 확인 불가 2. 클린 빌드·타입 체크·테스트·데이터 검증은 모두 통과했고, 환경 변수 누락·스테이징 잔재·운영 noindex·파괴적 DB 마이그레이션은 없습니다. 다만 롤백 런북, 헬스체크·알람 설정, 릴리즈 노트가 저장소에 없어 배포 절차의 복구·관측 준비가 부족합니다.

## 검수 컨텍스트

| 항목 | 값 | 근거 |
| :--- | :--- | :--- |
| 프로젝트명 | honest-fruit | `package.json:2` |
| 릴리즈 대상 브랜치/태그 | main @ `a49e20c` + `9b0cbb9` (태그 없음, 버전 `0.0.1`) | `git log`, `package.json:4` |
| 빌드/CI 명령어 | `npm ci` → `npm audit` → `check` → `validate:data` → `test` → `test:vitest` → `build` → `wrangler deploy` | `.github/workflows/deploy.yml:20-60` |
| 인프라/배포 설정 경로 | `.github/workflows/deploy.yml`, `wrangler.jsonc`, `astro.config.mjs` | 코드 |
| DB 마이그레이션 경로 | **N/A** — DB 없음(정적 데이터 TS 모듈) | `src/data/*`, `wrangler.jsonc` |
| 피처 플래그/환경 변수 템플릿 | `.env.example` (`PUBLIC_SITE_URL`, `SITE_URL_STRICT` 주석) | `.env.example:1-5` |

## 1. 빌드 및 사전 검증 실행 결과

| 항목 | 실행 명령 | 결과 | 비고 |
| :--- | :--- | :--- | :--- |
| Lint / Typecheck | `npm run check` (astro check) | Pass | 53 files, 0 errors / 0 warnings / 0 hints |
| 단위 테스트 | `npm test` | Pass | 30/30 |
| 통합(SSR·엔드포인트) 테스트 | `npm run test:vitest` | Pass | 4 files, 10/10 |
| 데이터 검증 | `npm run validate:data` | Pass | 196종, 경고 13건(단종일·출시일 미확인) |
| 프로덕션 빌드 | `npm run build` | Pass | 3.32s, dist 17.37MB, `PUBLIC_SITE_URL` 미설정 경고 후 기본 도메인 사용 |
| 의존성 감사 | `npm audit --audit-level=high` | Pass(정책 기준) | moderate 5건, high/critical 0건 |

## 2. 발견된 배포 리스크 및 결함

| ID | 심각도 | 영역 (설정/DB/롤백/모니터링) | 위치 (`파일:라인`) | 근거 인용 | 배포 전 필수 조치 |
| :--- | :--- | :--- | :--- | :--- | :--- |
| S5-01 | Major | 롤백 | `.github/workflows/deploy.yml:54-60` | 배포 스텝만 존재: `command: deploy`. 롤백 스크립트·런북(`wrangler rollback` 등)이나 이전 버전 복원 절차 문서가 없음. | Cloudflare Workers 버전 롤백 절차를 RUNBOOK으로 문서화하고, 장애 시 판단 기준(Step 6의 Rollback 권고 기준)과 연결. |
| S5-02 | Major | 모니터링 | `wrangler.jsonc:15-18` | `"observability": { "enabled": true, "traces": { "enabled": true, "head_sampling_rate": 0.1 } }`만 있고 헬스체크·업타임 알람·에러 알림 설정이 저장소에 없음. | Uptime 알람(핵심 URL)과 에러 알림(Workers 로그/트레이스 연동) 설정, 온콜 채널 문서화. |
| S5-03 | Major | 릴리즈 관리 | `package.json:4`, 저장소 루트 | `"version": "0.0.1"` 고정, CHANGELOG/릴리즈 노트·Known Issues 문서 없음. `/version.json`은 빌드 해시만 제공. | 릴리즈 노트/CHANGELOG 템플릿과 Known Issues 정리, 태그·버전 범프 규칙 수립. |
| S5-04 | Minor | 설정(버전 식별) | `package.json:4`, `src/pages/version.json.ts` | 버전이 고정값이고 태그가 없어 배포 단위 추적이 빌드 해시에만 의존. | S5-03과 함께 처리. |
| S5-05 | Minor | 설정(의존성) | `node_modules` (astro 빌드 체인) | `npm audit` moderate 5건(css-what/svgo). CI 임계(`--audit-level=high`)는 통과하지만 Known Issue로 기록 필요. | Step 4 S4-02 참조 — Astro 업데이트 시 해소 여부 확인. |

**검사에서 이상 없음(Pass 항목):**
- 환경 변수 대조: 코드 참조 `PUBLIC_SITE_URL`, `SITE_URL_STRICT`(`astro.config.mjs:8, 30`) ↔ `.env.example:4-5` ↔ CI `.github/workflows/deploy.yml:51-52` 모두 일치. `wrangler.jsonc`에 필요한 런타임 시크릿 없음.
- 스테이징 URL·테스트 결제 키·`DEBUG=true` 잔재: 소스 0건(로컬 dev 주소는 `tests/vitest/global-setup.ts:5`와 gitignore된 `.astro/dev.json`뿐).
- 운영 noindex 메타/헤더: 운영 HTML·응답 헤더에서 미발견(Step 6 교차 확인).
- DB 마이그레이션·파괴적 스키마 변경: N/A(DB 없음).
- 피처 플래그: N/A(플래그 없음).
- 빌드 산출물 커밋 여부: `dist/`, `public/og/pairs/`, `.astro/`가 `.gitignore`에 포함되어 작업 트리 clean 유지.

## 3. 운영자 수동 확인 필요 항목 (Human-in-the-Loop)

- Cloudflare 대시보드에서 현재 프로덕션 버전·배포 히스토리 확인 및 롤백 대상 버전 지정 가능 여부.
- 도메인·SSL 설정(커스텀 도메인 `honestfruit.yunyun.page`, zone `yunyun.page`)과 HSTS 등 엣지 설정의 지속성 확인.
- GitHub Repository variables `PUBLIC_SITE_URL` 값이 운영 도메인인지 확인.
- 업타임 알람·온콜 담당자 대기 확인(S5-02 관련).
- 운영 데이터가 없어 DB 스냅샷 백업 항목은 N/A.
