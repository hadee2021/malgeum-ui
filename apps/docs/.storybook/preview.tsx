import { definePreview } from '@storybook/react-vite';
import addonDocs from '@storybook/addon-docs';

// 배포 CSS와 같은 원본. 토큰(tokens.css)도 여기에 포함된다.
import '@ui-src/styles.css';

export default definePreview({
  addons: [addonDocs()],
  parameters: {
    layout: 'padded',
    controls: { expanded: true },
  },
  decorators: [
    // 문서 화면만 시안과 같은 글꼴·글자색으로 감싼다. (패키지 CSS는 body를 건드리지 않는다)
    (Story) => (
      <div
        style={{
          fontFamily: 'var(--mg-font-sans)',
          color: 'var(--mg-color-text)',
          fontSize: 'var(--mg-text-body)',
          lineHeight: 'var(--mg-text-body--line-height)',
        }}
      >
        <Story />
      </div>
    ),
  ],
});
