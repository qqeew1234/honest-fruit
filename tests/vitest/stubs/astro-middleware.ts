/**
 * Vitest 전용 스텁. `astro:middleware`는 Astro 파이프라인 안에서만 해석되는
 * 가상 모듈이라 Vitest 단독 실행에서는 찾을 수 없다. 실제 Astro 타입은
 * astro check가 검사하므로, 여기서는 핸들러를 그대로 반환한다.
 */
export function defineMiddleware(
  handler: (context: unknown, next: () => Promise<Response>) => Promise<Response>,
): (context: unknown, next: () => Promise<Response>) => Promise<Response> {
  return handler;
}
