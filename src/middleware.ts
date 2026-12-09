import { defineMiddleware } from 'astro:middleware';

/**
 * 전 응답 공통 보안 헤더.
 * CSP는 인라인 스크립트·외부 폰트(CDN)·허브 내비 스크립트(src 페이지 참조)를 쓰므로
 * 브라우저에서 위반 여부를 확인한 뒤 별도로 추가한다.
 */
export const onRequest = defineMiddleware(async (_context, next) => {
  const response = await next();
  response.headers.set('X-Content-Type-Options', 'nosniff');
  response.headers.set('Referrer-Policy', 'strict-origin-when-cross-origin');
  response.headers.set('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');
  return response;
});
