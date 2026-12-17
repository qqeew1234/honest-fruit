# [honest-fruit] Step 1 검수 리포트: 기획·범위 정합성

- **최종 판정:** Conditional Go
- **검수 기준:** `main @ a49e20c (working tree clean)` / `공식 PRD 없음 — README.md + docs/*.md를 기획 근거로 사용`
- **저장 파일:** `reports/honest-fruit_step1_report.md`
- **요약:** 공식 PRD가 없어 README 서술을 인수 기준(AC)으로 대체 매핑했고, 매핑 가능한 AC 8건 모두 구현·테스트 근거를 확인했습니다(Blocker 0, Major 0, Minor 5, 확인 불가 4). `check`(0 오류), `test`(30 통과), `test:vitest`(10 통과), `validate:data`(196종)가 모두 통과했으며, 문서 최신화·릴리즈 버전 식별·롤백 문서화 같은 경미한 갭만 남아 조건부 Go로 판정합니다.

## 검수 컨텍스트

| 항목 | 값 | 근거 |
| :--- | :--- | :--- |
| 프로젝트명 | honest-fruit | `package.json:2` |
| 릴리즈 버전 / 티켓 | v0.0.1 / 티켓 없음 | `package.json:4`, git tag 없음 |
| 기획서 / PRD | 없음 (README + docs 4건) | `docs/` 디렉터리 |
| 대상 브랜치 / 커밋 범위 | main @ `a49e20c` — 작업 트리 clean, 미병합 diff 없음 → **범위 대조 N/A** | `git status`, `git diff --stat main...HEAD` (빈 출력) |
| 지원 환경 매트릭스 | 미정의 | 문서화된 브라우저 지원 정책 없음 |
| 제외 범위 (Out of Scope) | 미문서화 | 릴리즈 단위 제외 범위 문서 없음 |

> 참고: DB 스키마 변경, 외부 API 변경, 피처 플래그는 애플리케이션 코드에서 사용하지 않아 **N/A**입니다 (데이터는 정적 TS 모듈).

## 자동 검사 결과 (근거)

| 명령 | 결과 |
| :--- | :--- |
| `npm run check` | 53개 파일, 0 errors / 0 warnings / 0 hints |
| `npm test` | 30 tests, 30 pass, 0 fail |
| `npm run test:vitest` | 4 files, 10 tests, 10 pass |
| `npm run validate:data` | 196종 검증 통과(Mac 식별자 56종, 기준일 2026-12-04), 데이터 경고 13건 |

## 1. 인수 기준(AC) 매핑 결과

> 공식 PRD가 없으므로 `README.md`의 제품 서술을 AC로 추출(normalize)해 매핑했습니다.

| AC ID | 요구사항 요약 | 구현 위치 (`파일:라인`) | 테스트 존재 여부 | 판정 |
| :--- | :--- | :--- | :--- | :--- |
| AC-01 | 확인된 공식 사양·실측만 비교, 미확인 수치는 `미측정` 표시 (0·추정 금지) | `src/schemas/device.ts:20-48` (UNMEASURED_LABEL·MeasurementSchema), `src/lib/measured.ts:42-49` | 있음 — `tests/measured.test.ts`, `tests/logic.test.ts` | Pass |
| AC-02 | 16개 그룹 196종 등록 | `src/data/models.ts:19-49`, `src/data/catalog.ts:75` | 있음 — `validate:data` 196종 출력 | Pass |
| AC-03 | 홈에서 모델 선택 → 같은 슬롯 N-1과 비교 | `src/pages/index.astro:18-36, 144-169`, `src/scripts/home.ts:122-201` | 있음 — `tests/logic.test.ts` (기본쌍·슬롯) | Pass |
| AC-04 | 공식 사양 출처 링크 제공, 출처 미확인 벤치마크 미표시 | `src/pages/compare/[pair].astro:459-493`, `src/lib/spec-builders.ts`, `src/lib/measured.ts:9-40` | 있음 — `tests/spec-builders.test.ts` | Pass |
| AC-05 | 가격은 USD 공식 출고가만 비교 | `src/lib/compare.ts:62-104`, `src/schemas/device.ts:82-97` | 있음 — `tests/logic.test.ts` (pickPrice/makePriceRow) | Pass |
| AC-06 | 기본쌍은 같은 슬롯(그룹·서브라인업·칩 등급, Mac은 화면 크기) N±1만; 상대 없으면 쌍 미생성·홈/사이트맵/OG 제외 | `src/data/models.ts:131-185`, `src/pages/sitemap.xml.ts:11-14`, `src/pages/index.astro:35`, `scripts/generate-og.ts:11` | 있음 — `tests/logic.test.ts`, `tests/vitest/sitemap.test.ts` | Pass |
| AC-07 | Zod 스키마 검증, measured 값은 숫자·단위·출처·URL 포함 | `src/schemas/device.ts:25-48`, `src/data/models.ts:43-46`, `scripts/validate-data.ts:59-65` | 있음 — `validate:data` 통과 | Pass |
| AC-08 | 핵심 요약은 `summaries.ts`, 출처 검증 기준일은 `constants.ts` 단일 관리 | `src/data/summaries.ts`, `src/data/constants.ts:2`, `src/data/models.ts:43-46` | 간접 — `validate:data` | Pass |

## 2. 발견된 결함 및 갭(Gap)

| ID | 심각도 | 구분 | 근거 인용 (기획 vs 코드) | 권고 조치 |
| :--- | :--- | :--- | :--- | :--- |
| S1-01 | Minor | 누락(기획 문서) | README가 요구사항을 서술하지만 공식 PRD·릴리즈 AC·제외 범위 문서가 없음. `docs/`에는 리뷰·계획 4건뿐. | 릴리즈 단위 AC/범위를 `docs/`에 정리하고 README에서 링크. |
| S1-02 | Minor | 불일치(문서-코드) | `docs/ui-ux-review-plan.md:12` "94종", `:103` "146종" vs README "196종"; `docs/design-improvement-plan.md:149` `src/pages/styles.css` vs 실제 `src/styles.css`; 다수의 구 line 번호 참조. | 문서 상단 상태 업데이트 및 수치·경로 갱신. |
| S1-03 | Minor | 누락(릴리즈 관리) | `package.json:4` version 0.0.1 고정, git tag 없음, `/version.json`은 빌드 해시(`src/pages/version.json.ts`). 릴리즈 식별·롤백 기준 불명. | 릴리즈 태그와 버전 범프 규칙 정의. |
| S1-04 | Minor | 누락(운영 문서) | `.github/workflows/deploy.yml:54-60`은 배포만 수행. 롤백 절차가 저장소에 문서화되어 있지 않음. | Cloudflare Workers 버전 롤백(`wrangler rollback` 등) 절차를 README에 기록. |
| S1-05 | Minor | 엣지케이스(데이터 상태) | `validate:data` 경고 13건 — 동일 슬롯 후속 없이 2년 초과 8종, 출시일 미확인 5종. `docs/site-review-2026-12-09.md:130-131`에서도 S3로 추적 중. | 단종일 공식 대조, 액세서리 출시일 확인. |

## 3. 확인 불가 항목 (Unverified)

- **지원 환경 매트릭스**: 공식 지원 브라우저 정책 문서가 없어 "최신 브라우저 기준"으로 가정만 가능.
- **제외 범위(Out of Scope)**: 릴리즈 단위 제외 범위가 문서화되어 있지 않음.
- **릴리즈 버전/티켓**: 버전 태그·티켓 연결이 없어 릴리즈 단위 추적 불가(S1-03과 연관).
- **196종 개별 스펙의 외부 출처 정확성**: 이번 검수는 코드/문서 내부 정합성만 다룸. 표본 외부 대조 기록은 `docs/site-review-2026-12-09.md` 참조.
