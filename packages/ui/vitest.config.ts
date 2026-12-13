import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    // 부품 테스트는 DOM이 필요하다. 파일을 읽는 토큰 테스트는 맨 위 주석으로 node 환경을 쓴다.
    environment: 'jsdom',
    setupFiles: ['src/test/setup.ts'],
    include: ['src/**/*.test.{ts,tsx}', 'scripts/**/*.test.ts'],
  },
});
