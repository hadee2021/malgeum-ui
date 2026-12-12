import preview from '../../.storybook/preview';
import { ColorTokens, RadiusTokens, SpacingTokens, TypographyTokens } from './TokenPages';

const meta = preview.meta({
  title: '토큰',
  parameters: { controls: { disable: true } },
});

export const Colors = meta.story({ name: '색', render: () => <ColorTokens /> });
export const Typography = meta.story({ name: '글자', render: () => <TypographyTokens /> });
export const Spacing = meta.story({ name: '간격', render: () => <SpacingTokens /> });
export const Radius = meta.story({ name: '모서리', render: () => <RadiusTokens /> });
