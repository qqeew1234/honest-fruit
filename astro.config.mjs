// @ts-check
import { defineConfig } from 'astro/config';
import tailwindcss from '@tailwindcss/vite';

import cloudflare from '@astrojs/cloudflare';

/** 예시/기본 도메인. 이 값이 그대로 프로덕션 빌드에 쓰이면 경고한다. */
const EXAMPLE_SITE = 'https://honestfruit.yunyun.page';

const site = process.env.PUBLIC_SITE_URL ?? EXAMPLE_SITE;
const isProductionBuild = process.argv.includes('build');

let siteHost;
let exampleHost;
try {
  siteHost = new URL(site).hostname;
  exampleHost = new URL(EXAMPLE_SITE).hostname;
} catch {
  throw new Error(`[HonestFruit] PUBLIC_SITE_URL이 올바른 URL이 아닙니다: ${site}`);
}

// 프로덕션 빌드에서 예시 도메인이 그대로 남아 있으면 알린다.
// SITE_URL_STRICT=1 이면 경고 대신 빌드를 실패시킨다(CI 용).
if (isProductionBuild && siteHost === exampleHost) {
  const message = `PUBLIC_SITE_URL이 예시 도메인(${EXAMPLE_SITE})입니다. 배포 전에 실제 도메인을 설정하세요.`;
  if (process.env.SITE_URL_STRICT === '1') {
    throw new Error(`[HonestFruit] ${message}`);
  }
  console.warn(`\n\x1b[33m⚠ [HonestFruit] ${message}\x1b[0m\n`);
}

// https://astro.build/config
export default defineConfig({
  site,
  output: 'server',
  adapter: cloudflare({ imageService: 'passthrough' }),
  vite: {
    plugins: [tailwindcss()]
  }
});
