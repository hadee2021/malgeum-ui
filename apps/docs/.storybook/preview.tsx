import { definePreview } from '@storybook/react-vite';
import addonDocs from '@storybook/addon-docs';
import addonA11y from '@storybook/addon-a11y';
// "상태 모음" 스토리에서 hover·focus를 고정해 보여 준다(parameters.pseudo)
import addonPseudo from 'storybook-addon-pseudo-states';

// 배포 CSS와 같은 원본. 토큰(tokens.css)도 여기에 포함된다.
import '@ui-src/styles.css';

export default definePreview({
  addons: [addonDocs(), addonA11y(), addonPseudo()],
  parameters: {
    layout: 'padded',
    controls: { expanded: true },
    // 접근성 패널: 위반을 오류로 표시한다(실제 브라우저라 색 대비도 검사됨).
    a11y: { test: 'error' },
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
