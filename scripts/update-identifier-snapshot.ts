/**
 * Apple 공식 식별 페이지에서 Mac 모델 식별자를 추출해 보조 원본을 만든다.
 *
 * - 대상 페이지(Apple Support "Identify your ..."):
 *   MacBook Pro 108052 / MacBook Air 102869 / Mac mini 102852 /
 *   iMac 108054 / Mac Studio 102231
 * - 결과는 scripts/apple-identifier-raw.json 에 출력되며,
 *   검증 기준 파일(src/data/apple-model-identifiers.json)은 **자동으로 덮어쓰지 않는다.**
 *   사람이 원본을 검토한 뒤 기준 스냅샷을 갱신/커밋한다.
 *
 * 사용: npm run update:identifiers
 */
import { writeFileSync } from 'node:fs';

const PAGES = {
  'macbook-pro': 'https://support.apple.com/en-us/108052',
  'macbook-air': 'https://support.apple.com/en-us/102869',
  'mac-mini': 'https://support.apple.com/en-us/102852',
  imac: 'https://support.apple.com/en-us/108054',
  'mac-studio': 'https://support.apple.com/en-us/102231',
} as const;

const NAME_RE = /(iMac|MacBook Pro|MacBook Air|Mac mini|Mac Studio|Mac Pro)\s*\([^)]*\)/g;

const clean = (html: string) =>
  html
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&#39;/g, "'")
    .replace(/\s+/g, ' ');

function parse(text: string): Record<string, string[]> {
  const parts = text.split(/Model Identifier:\s*/i);
  const out: Record<string, string[]> = {};
  for (let i = 1; i < parts.length; i++) {
    const ids = parts[i].match(/^([A-Za-z]+\d+,\d+(?:\s*,\s*[A-Za-z]+\d+,\d+)*)/);
    if (!ids) continue;
    const idList = ids[1].split(/\s*,\s*/).filter(Boolean);
    const before = parts[i - 1];
    const names = [...before.matchAll(NAME_RE)];
    const name = names.length ? names[names.length - 1][0] : before.slice(-60).trim();
    // 같은 이름이 여러 번 나오면(구성별) 식별자를 합친다.
    out[name] = [...(out[name] ?? []), ...idList];
  }
  return out;
}

const result: Record<string, unknown> = { fetched_at: new Date().toISOString(), pages: {} };

for (const [key, url] of Object.entries(PAGES)) {
  const res = await fetch(url);
  if (!res.ok) {
    console.error(`✗ ${key}: HTTP ${res.status} ${url}`);
    process.exit(1);
  }
  const parsed = parse(clean(await res.text()));
  (result.pages as Record<string, unknown>)[key] = { source_url: url, models: parsed };
  console.log(`✓ ${key}: ${Object.keys(parsed).length}개 모델명`);
}

writeFileSync(
  new URL('./apple-identifier-raw.json', import.meta.url),
  JSON.stringify(result, null, 2) + '\n',
  'utf8',
);
console.log('→ scripts/apple-identifier-raw.json 생성 (기준 스냅샷은 자동 변경되지 않습니다).');