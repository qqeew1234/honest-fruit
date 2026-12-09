# HonestFruit · 정직한 과일

Apple Silicon Mac의 공식 사양과 출처가 확인된 측정값을 비교합니다. 확인되지 않은 수치는 `미측정`으로 표시합니다.

## 시작하기

```sh
npm ci
npm run dev
```

MacBook, Mac mini, Mac Studio, Mac Pro, iMac, iPhone, iPad, Watch, AirPods, Display, TV, Home, Vision, AirTag, 액세서리, Apple Silicon 16개 그룹에 167종을 등록했습니다. 홈에서 모델을 골라 N-1 모델과 비교할 수 있습니다. 공식 기술 사양은 출처 링크와 함께 제공하며, 벤치마크는 출처를 확인하기 전까지 표시하지 않습니다. 가격은 USD 공식 출고가만 다룹니다.

기본 비교쌍은 같은 슬롯(그룹·서브라인업·칩 등급, Mac은 화면 크기)의 직전 세대 또는 다음 세대와만 만듭니다. 슬롯에 맞는 상대가 없으면 임의의 모델과 비교쌍을 만들지 않고, 홈 카드·사이트맵·OG 이미지에서도 제외합니다.

## 데이터 추가

`src/schemas/device.ts`의 Zod 스키마에 맞춰 `src/data/models.ts`에 모델을 추가합니다. `measured` 값에는 숫자, 단위, 출처 이름, URL을 넣고, 값이 없으면 `unmeasured` 또는 `not_applicable` 상태와 이유를 사용합니다. 빈 값을 `0`으로 대체하지 않습니다. 핵심 요약은 `src/data/summaries.ts`에 모델 id로 등록하며, 출처 검증 기준일은 `src/data/constants.ts` 한 곳에서 관리합니다.

## 배포

GitHub Actions는 PR에서 Astro 검사와 Cloudflare용 빌드를 실행합니다. `main`에 push하거나 workflow를 수동 실행하면 Cloudflare Workers에 배포합니다.

GitHub 저장소의 **Settings → Secrets and variables → Actions**에 다음 Repository secrets를 등록하세요.

- `CLOUDFLARE_ACCOUNT_ID`
- `CLOUDFLARE_API_TOKEN` — 배포할 계정의 Workers 편집 권한만 부여

Repository variables에는 다음 변수를 등록하세요.

- `PUBLIC_SITE_URL` — 프로덕션 사이트 URL (예: `https://honestfruit.yunyun.page`)

토큰은 저장소에 커밋하지 않습니다. Worker 이름과 런타임 설정은 `wrangler.jsonc`에서 관리합니다.

## 명령

- `npm run dev` — 로컬 개발
- `npm run check` — Astro 및 TypeScript 검사
- `npm run validate:data` — 디바이스 데이터 스키마 및 모델 식별자 검증
- `npm test` — 비교·판정 로직 단위 테스트
- `npm run generate:og` — 기본 비교쌍의 소셜 미리보기 PNG 생성(`npm run build` 전에 자동 실행, 오래된 PNG는 정리)
- `npm run fetch:images` — 빌드 후(`dist/client/models.json` 필요) 뉴스룸 대표 이미지로 `public/images`를 갱신. 기존 이미지를 덮어쓰므로 실행 전에 확인할 것
- `npm run build` — 배포용 빌드
- `npm run deploy` — 인증된 Cloudflare 계정에 배포
- `npm run generate-types` — Worker 타입 생성

## 독립 프로젝트 고지

HonestFruit(정직한 과일)는 Apple Inc.와 무관한 독립 하드웨어 스펙 비교 프로젝트입니다.
