import { fileURLToPath } from 'node:url';
import { defineMain } from '@storybook/react-vite/node';
import tailwindcss from '@tailwindcss/vite';

export default defineMain({
  framework: '@storybook/react-vite',
  stories: [
    // 문서 앱 자체 페이지(토큰 등)
    '../src/**/*.mdx',
    '../src/**/*.stories.@(ts|tsx)',
    // 부품 스토리는 부품 옆에 둔다 (packages/ui/src/components/*/*.stories.tsx)
    '../../../packages/ui/src/**/*.stories.@(ts|tsx)',
  ],
  addons: ['@storybook/addon-docs'],
  async viteFinal(config) {
    const { mergeConfig } = await import('vite');
    return mergeConfig(config, {
      // packages/ui/src/styles.css를 Tailwind v4로 바로 컴파일 (소스 수정이 즉시 반영됨)
      plugins: [tailwindcss()],
      resolve: {
        alias: {
          '@ui-src': fileURLToPath(new URL('../../../packages/ui/src', import.meta.url)),
        },
      },
    });
  },
});
