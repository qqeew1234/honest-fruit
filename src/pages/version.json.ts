import type { APIRoute } from 'astro';
import { models } from '../data/models';

/**
 * 배포 빌드 식별용 경량 엔드포인트.
 * 모델 데이터셋 내용으로 해시를 계산해, 값이 바뀌면 클라이언트가 업데이트를 감지합니다.
 */
export const prerender = true;

/** FNV-1a 32bit — 데이터셋 문자열에서 짧고 안정적인 버전 해시를 만듭니다. */
const hash = (input: string): string => {
  let h = 0x811c9dc5;
  for (let i = 0; i < input.length; i += 1) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return (h >>> 0).toString(16).padStart(8, '0');
};

export const GET: APIRoute = () =>
  new Response(JSON.stringify({ version: hash(JSON.stringify(models)) }, null, 2), {
    headers: { 'content-type': 'application/json; charset=utf-8' },
  });