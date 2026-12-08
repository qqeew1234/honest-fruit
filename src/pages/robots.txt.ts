import type { APIRoute } from 'astro';

export const prerender = true;

export const GET: APIRoute = ({ site }) => {
  const siteBase = site ?? new URL('https://honestfruit.yunyun.page');
  return new Response(
    `User-agent: *\nAllow: /\nSitemap: ${new URL('/sitemap.xml', siteBase).href}\n`,
    { headers: { 'content-type': 'text/plain; charset=utf-8' } },
  );
};
