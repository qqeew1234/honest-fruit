import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vitest/config';

export default defineConfig({
  resolve: {
    alias: {
      'astro:middleware': fileURLToPath(new URL('./tests/vitest/stubs/astro-middleware.ts', import.meta.url)),
    },
  },
  test: {
    environment: 'node',
    include: ['tests/vitest/**/*.test.ts'],
    globalSetup: ['./tests/vitest/global-setup.ts'],
    testTimeout: 60_000,
    hookTimeout: 180_000,
  },
});
