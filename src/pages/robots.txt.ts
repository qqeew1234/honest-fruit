import type { APIRoute } from 'astro';
import { SITE_FALLBACK_URL } from '../data/constants';

export const prerender = true;

export const GET: APIRoute = ({ site }) => {
  const siteBase = site ?? new URL(SITE_FALLBACK_URL);
  return new Response(
    `User-agent: *\nAllow: /\nSitemap: ${new URL('/sitemap.xml', siteBase).href}\n`,
    { headers: { 'content-type': 'text/plain; charset=utf-8' } },
  );
};
