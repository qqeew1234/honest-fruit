import type { APIRoute } from 'astro';
import { models, defaultPairForModel } from '../data/models';
import { CHECKED_AT, SITE_FALLBACK_URL } from '../data/constants';

export const prerender = true;

/** 홈 + 모델별 기본 비교쌍(중복 제거)을 사이트맵에 노출한다. */
export const GET: APIRoute = ({ site }) => {
  const siteBase = site ?? new URL(SITE_FALLBACK_URL);
  const paths = new Set<string>(['/', '/methodology']);
  for (const model of models) {
    const pair = defaultPairForModel(model);
    if (pair) paths.add(`/compare/${pair[0].id}-vs-${pair[1].id}`);
  }
  const entries = [...paths].map((path) =>
    `  <url><loc>${new URL(path, siteBase).href}</loc><lastmod>${CHECKED_AT}</lastmod></url>`,
  ).join('\n');
  return new Response(
    `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${entries}\n</urlset>\n`,
    { headers: { 'content-type': 'application/xml; charset=utf-8' } },
  );
};
