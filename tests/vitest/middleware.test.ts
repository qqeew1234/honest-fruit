import { describe, expect, it } from 'vitest';
import { onRequest } from '../../src/middleware';

describe('보안 헤더 미들웨어', () => {
  it('전 응답에 보안 헤더와 CSP를 설정한다', async () => {
    const response = (await onRequest({} as Parameters<typeof onRequest>[0], async () => new Response('ok'))) as Response;
    expect(response.headers.get('x-content-type-options')).toBe('nosniff');
    expect(response.headers.get('referrer-policy')).toBe('strict-origin-when-cross-origin');
    expect(response.headers.get('permissions-policy')).toContain('camera=()');
    const csp = response.headers.get('content-security-policy') ?? '';
    expect(csp).toContain("default-src 'self'");
    expect(csp).toContain("object-src 'none'");
    expect(csp).toContain("base-uri 'self'");
    expect(csp).toContain("frame-ancestors 'self'");
    expect(csp).toContain("form-action 'self'");
  });

  it('다음 핸들러의 응답 본문을 그대로 통과시킨다', async () => {
    const response = (await onRequest({} as Parameters<typeof onRequest>[0], async () => new Response('ok'))) as Response;
    expect(await response.text()).toBe('ok');
  });
});
