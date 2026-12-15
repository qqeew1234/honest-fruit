import { describe, expect, it } from 'vitest';
import { GET } from '../../src/pages/sitemap.xml';
import { models, defaultPairForModel } from '../../src/data/models';
import { CHECKED_AT } from '../../src/data/constants';

describe('/sitemap.xml', () => {
  it('홈·측정 기준과 모델별 기본 비교쌍만 중복 없이 포함한다', async () => {
    const site = new URL('https://honestfruit.yunyun.page/');
    const response = await GET({ site } as Parameters<typeof GET>[0]);
    expect(response.status).toBe(200);

    const xml = await response.text();
    const locs = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);

    const expectedPaths = new Set(['/', '/methodology']);
    for (const model of models) {
      const pair = defaultPairForModel(model);
      if (pair) expectedPaths.add(`/compare/${pair[0].id}-vs-${pair[1].id}`);
    }

    expect(new Set(locs.map((loc) => new URL(loc).pathname))).toEqual(expectedPaths);
    expect(locs).toHaveLength(expectedPaths.size);
    expect(locs.every((loc) => loc.startsWith('https://honestfruit.yunyun.page/'))).toBe(true);
    expect(xml).toContain(`<lastmod>${CHECKED_AT}</lastmod>`);
  });
});
