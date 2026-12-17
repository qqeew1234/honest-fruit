# [honest-fruit] Step 3 검수 리포트: 핵심 사용자 여정 및 기능

- **최종 판정:** Go
- **실행 환경:** `Windows 로컬 / main @ a49e20c + reports 커밋 9b0cbb9 / Astro dev http://localhost:4321 / headless Edge(CDP)`
- **저장 파일:** `reports/honest-fruit_step3_report.md`
- **요약:** Blocker 0, Major 0, Minor 2, 확인 불가 5. 단위·통합·SSR 테스트 전부 통과했고, headless Edge(CDP)로 홈 검색·필터·정렬·비교 선택, 테마 저장, 비교 페이지 토글·구성 선택·링크 복사·PNG 저장, 뒤로가기, 자기 자신 비교 방지, 기준 A 고정, 라우팅·API 엔드포인트까지 실제 조작으로 검증해 전 시나리오가 기대대로 동작했습니다. 애플리케이션 결함은 발견되지 않았고, 브라우저 E2E 자동화 부재와 테스트 하니스의 포트 의존성만 Minor로 남았습니다.

## 검수 컨텍스트

| 항목 | 값 | 근거 |
| :--- | :--- | :--- |
| 프로젝트명 | honest-fruit | `package.json:2` |
| 검수 대상 환경 | 로컬 dev 서버 `http://localhost:4321` (`astro dev --background`) + 운영 도메인 HTTP 확인 | 실행 로그 |
| 핵심 사용자 여정 | 홈 검색→필터→정렬→모델 2개 선택→비교 이동 / 비교 페이지 A·B 교체·스왑·토글·구성·공유·PNG / 딥링크·뒤로가기·새로고침 | `src/pages/index.astro`, `src/pages/compare/[pair].astro` |
| 실행 가능한 테스트 명령어 | `npm test`, `npm run test:vitest`, `npm run check` | `package.json:8-24` |
| 테스트 계정 및 역할 | **N/A** — 계정·로그인·권한 시스템이 없음(공개 읽기 전용 사이트) | `src/pages/*`, `src/middleware.ts` |
| 외부 연동 모드 | **N/A** — 결제·이메일·웹훅 연동 없음 | `package.json:25-37` |

## 1. 실행 명령 및 결과 로그

| 명령어 | 종료 코드 | 요약 (Pass / Fail / Skip) | 비고 |
| :--- | :--- | :--- | :--- |
| `npm run check` | 0 | Pass — 53 files, 0 errors / 0 warnings | Astro + TypeScript |
| `npm test` | 0 | Pass — 30 tests, 30 pass, 0 fail | `tsx --test tests/*.test.ts` |
| `npm run test:vitest` | 0 | Pass — 4 files, 10 tests, 10 pass | SSR·엔드포인트 통합 테스트 |
| `npm run validate:data` | 0 | Pass — 196종 검증(경고 13건) | 데이터 스키마·식별자 |
| `node cdp-e2e.mjs` (headless Edge CDP, 외부 창 미실행) | 0 | Pass — 시나리오 전부 기대값 일치, 네트워크 실패 0건 | 아래 상세 |

### headless E2E 실행 상세 (CDP 실조작 결과)

| 여정 | 기대 | 실제 |
| :--- | :--- | :--- |
| 홈 초기 상태 | 기본쌍 2개 선택된 비교 독 표시 | `비교 선택 2/2`, `MacBook Pro 14 · M5 vs MacBook Pro 14 · M4` |
| 검색 `M5 Pro` | 결과 축소·건수 안내 | `4종 표시`, 카드 4개 노출 |
| 검색 지우기 | 전체 복원 | `196종 표시` |
| 실측 필터 | `aria-pressed=true`·건수 축소 | `83종 표시` |
| 가격 정렬 | 그리드 내 가격 오름차순 | `1299, 1299, 1599, 1599…` |
| 없는 검색어 | 빈 상태 안내 표시 | `#search-empty` 표시, `role="status"` |
| 카드 2개 선택 | 독 갱신·비교 링크 활성 | `href=/compare/mbp-13-m2-vs-mbp-13-m1`, `aria-pressed=true` |
| 독 초기화 | 독 숨김 | `hidden=true` |
| 테마 토글 | 저장 및 새로고침 후 유지 | dark→light, `localStorage=light`, reload 후 `light` |
| 비교 페이지 | h1·셀렉트·스왑 링크 | `MacBook Pro 14 · M5 vs MacBook Pro 14 · M4`, swap `/compare/mbp-14-m4-vs-mbp-14-m5` |
| `차이점만` | 본문 클래스·행 숨김 | `aria-pressed=true`, 요약 10행·스펙 48행 숨김 |
| `실측만` | 본문 클래스·행 숨김 | `aria-pressed=true`, 미실측 8행 숨김 |
| 구성(메모리) 변경 | 상태 안내 문구 | `Pro 14 · M5 32GB 구성 선택 · 가격은 기본 구성 기준…` |
| 링크 복사 | 성공/실패 피드백 | `복사 완료` + `#share-status` 안내(clipboard 권한 부여 시) |
| PNG 저장 | 파일 생성 | `macbook-pro-14-m5-vs-macbook-pro-14-m4.png` 다운로드 생성(검수 후 삭제) |
| 뒤로가기 | 홈 복원 | `/` 복원, 검색 입력 존재 |
| 자기 자신 비교(B=A) | 동일 모델 쌍으로 이동하지 않음 | `/compare/mbp-14-m5-vs-mbp-14-m4` 유지(대체 모델 선택) |
| 기준 A 고정(기본 on) | A 변경 시 B 유지 | A=`mb-neo-a18-pro` 변경 후 B=`mbp-14-m4` 유지 |
| 잘못된 쌍 URL(자기 자신/그룹 간) | 기본쌍으로 302 | 302 → `/compare/mbp-14-m6-vs-mbp-14-m5` |
| 없는 모델 쌍 | 404 | 404 (404 페이지 렌더) |
| 없는 페이지 | 404 | 404 |
| 역순 쌍 URL | 200 + canonical 정규화 | 200, canonical `…/mbp-14-m5-vs-mbp-14-m4` |
| API 엔드포인트 | 정상 응답 | `/models.json` 196개, `/version.json` 해시, `/sitemap.xml` 192 URL, `/robots.txt` OK |
| 정적 자산 | 200 | favicon·touch icon·그룹 SVG·제품 JPG·OG 기본/쌍 PNG 전부 200 |

부작용 관리: 테스트는 읽기 전용 탐색이며 서버·DB에 데이터를 생성하지 않았습니다. 다운로드 PNG와 브라우저 임시 프로필은 실행 후 삭제했습니다.

## 2. 발견된 기능 결함

| ID | 심각도 | 여정/모듈 | 위치 (`파일:라인` 또는 API 엔드포인트) | 재현 절차 및 근거 인용 | 권고 조치 |
| :--- | :--- | :--- | :--- | :--- | :--- |
| S3-01 | Minor | 테스트 자동화 | `package.json:14-15`, `.github/workflows/deploy.yml:36-39` | CI는 단위(`tsx --test`)와 vitest(SSR·엔드포인트)만 실행한다. 실제 브라우저를 조작하는 E2E(Playwright 등)가 저장소에 없어, 이번 검수에서 CDP로 수행한 검색·토글·공유·PNG 같은 여정은 자동 회귀 보호가 없다. | Playwright 등 headless E2E 스위트를 CI에 추가하거나, 최소한 핵심 여정 스모크를 별도 워크플로로 운영. |
| S3-02 | Minor | 테스트 하니스 | `tests/vitest/global-setup.ts:25-28` | `astro dev --background`는 이미 실행 중인 백그라운드 dev 서버가 있으면 새 서버를 띄우지 않는다. 로컬에서 dev 서버가 4321에 떠 있는 상태로 `npm run test:vitest`를 실행하자 4399 서버가 기동하지 않아 `waitForServer`가 타임아웃(120초)으로 실패했다. CI 단독 실행에서는 통과(4 files / 10 tests). | global setup이 기존 서버 존재 시 재사용하거나, 포트 충돌을 감지해 명확한 메시지로 실패하도록 개선. |

## 3. 테스트 커버리지 공백 및 확인 불가 항목

- **N/A (애플리케이션에 해당 기능 없음):** 인증·세션 만료·비밀번호 복구·RBAC(계정 시스템 없음), 결제·주문·취소/환불·알림·웹훅(외부 연동 없음), 관리자 리소스 API(없음).
- 검색어 특수문자·초장문 입력, 버튼 연타(중복 제출) 멱등성은 E2E로 검증하지 못했습니다(라우팅은 단순 이동이라 중복 생성 위험 없음).
- PNG 저장은 파일 생성까지만 확인했고 이미지 내용(픽셀)은 검증하지 않았습니다.
- 실기기(iOS Safari)·스크린리더(NVDA/VoiceOver) 순회는 이 환경에서 실행 불가합니다.
- 콘솔 로그 1건(`WebSocket … Page entered Back-Forward Cache`)은 dev 서버 HMR 특유의 메시지로 애플리케이션 결함이 아닙니다. 운영 환경 콘솔 이상은 Step 6에서 별도 확인했습니다.
