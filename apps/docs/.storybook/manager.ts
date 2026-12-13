import { addons } from 'storybook/manager-api';
import { create } from 'storybook/theming';

// 문서 사이트 이름(사이드바 위 이름, 브라우저 탭 제목)을 malgeum-ui로.
addons.setConfig({
  theme: create({
    base: 'light',
    brandTitle: 'malgeum-ui',
    brandUrl: 'https://github.com/hadee2021/malgeum-ui',
    brandTarget: '_self',
  }),
});
