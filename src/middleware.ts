import { defineMiddleware } from 'astro:middleware';

/**
 * 전 응답 공통 보안 헤더.
 * CSP 허용 목록 근거: 자체 에셋(_astro 번들·이미지), Pretendard 폰트(jsDelivr),
 * 프로덕션 허브 내비 스크립트(yunyun.page/nav.js, SRI 고정)와 그 projects.json fetch,
 * Cloudflare 에지 주입 웹 분석 비콘(static.cloudflareinsights.com, 전송은 cloudflareinsights.com).
 * 인라인 이벤트 핸들러는 쓰지 않으며 Astro 인라인 스크립트가 있으면 'unsafe-inline'으로 허용한다.
 */
const CSP = [
  "default-src 'self'",
  "script-src 'self' 'unsafe-inline' https://yunyun.page https://static.cloudflareinsights.com",
  "style-src 'self' 'unsafe-inline' https://cdn.jsdelivr.net",
  "font-src 'self' https://cdn.jsdelivr.net data:",
  "img-src 'self' data: blob: https://yunyun.page https://*.yunyun.page",
  "connect-src 'self' https://yunyun.page https://cloudflareinsights.com",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'self'",
].join('; ');

export const onRequest = defineMiddleware(async (_context, next) => {
  const response = await next();
  response.headers.set('X-Content-Type-Options', 'nosniff');
  response.headers.set('Referrer-Policy', 'strict-origin-when-cross-origin');
  response.headers.set('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');
  response.headers.set('Content-Security-Policy', CSP);
  return response;
});
