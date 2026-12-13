import { fileURLToPath } from 'node:url';
import { defineMain } from '@storybook/react-vite/node';
import tailwindcss from '@tailwindcss/vite';

const uiSrc = fileURLToPath(new URL('../../../packages/ui/src', import.meta.url));

export default defineMain({
  framework: '@storybook/react-vite',
  stories: [
    // 문서 앱 페이지(토큰, 부품). 부품 스토리는 src/components/에 있다.
    // packages/ui에 두지 않는 이유: 패키지가 Storybook에 의존하지 않게 하기 위해.
    '../src/**/*.mdx',
    '../src/**/*.stories.@(ts|tsx)',
  ],
  addons: ['@storybook/addon-docs', '@storybook/addon-a11y', 'storybook-addon-pseudo-states'],
  async viteFinal(config) {
    const { mergeConfig } = await import('vite');
    return mergeConfig(config, {
      // packages/ui/src/styles.css를 Tailwind v4로 바로 컴파일 (소스 수정이 즉시 반영됨)
      plugins: [tailwindcss()],
      resolve: {
        alias: [
          { find: /^@ui-src\//, replacement: `${uiSrc}/` },
          // 스토리는 쓰는 쪽과 같은 모양으로 `from 'malgeum-ui'`를 쓰고, 빌드 없이 소스를 읽는다.
          { find: /^malgeum-ui$/, replacement: `${uiSrc}/index.ts` },
        ],
      },
    });
  },
});
