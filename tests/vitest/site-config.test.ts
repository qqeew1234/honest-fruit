import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { SITE_FALLBACK_URL } from '../../src/data/constants';

describe('기본 도메인 동기화', () => {
  it('astro.config.mjs의 DEFAULT_SITE와 SITE_FALLBACK_URL이 같다', () => {
    const config = readFileSync(new URL('../../astro.config.mjs', import.meta.url), 'utf8');
    const match = config.match(/const DEFAULT_SITE = '([^']+)'/);
    expect(match?.[1]).toBe(SITE_FALLBACK_URL);
  });
});
