import { useState } from 'react';
import { Button, Callout } from 'malgeum-ui';
import preview from '../../.storybook/preview';
import { StateCell, StateGrid } from './StateGrid';

const body = '조기상환 조건을 하나도 채우지 못하면 만기에 원금 손실이 생길 수 있어요.';

const meta = preview.meta({
  title: '부품/Callout',
  component: Callout,
  args: { children: body, variant: 'neutral', live: false },
  argTypes: {
    variant: { control: 'inline-radio', options: ['neutral', 'primary', 'positive', 'danger'] },
    title: { control: 'text' },
    children: { control: 'text' },
  },
  decorators: [
    (Story) => (
      <div style={{ maxWidth: '32rem' }}>
        <Story />
      </div>
    ),
  ],
  parameters: {
    docs: {
      description: {
        component:
          '알림 상자. 기본은 role 없는 항상 보이는 안내입니다. 나중에 나타나거나 바뀌는 안내는 `live`를 켜면 ' +
          '`role="status"`가 붙어 스크린 리더가 읽어 줍니다(상자는 미리 그려 두고 내용만 바꿔 주세요). ' +
          '색만으로 뜻을 전하지 않도록 제목이나 본문이 뜻을 담게 써 주세요.',
      },
    },
  },
});

export const Neutral = meta.story({ name: '중립(neutral)' });

export const WithTitle = meta.story({
  name: '제목',
  args: { title: '투자 전에 확인해 주세요' },
});

export const Primary = meta.story({
  name: '강조(primary)',
  args: {
    variant: 'primary',
    title: '알아 두면 좋아요',
    children: '평가일이 휴일이면 다음 영업일에 평가해요.',
  },
});

export const Positive = meta.story({
  name: '긍정(positive)',
  args: {
    variant: 'positive',
    title: '조기상환 조건 충족',
    children: '2차 평가일에 조건을 채워 상환될 예정이에요.',
  },
});

export const Danger = meta.story({
  name: '경고(danger)',
  args: { variant: 'danger', title: '원금 손실 위험', children: body },
});

export const Live = meta.story({
  name: 'live(role="status")',
  parameters: {
    controls: { disable: true },
    docs: {
      description: {
        story: '버튼을 누르면 상자 안의 문구가 바뀌고, 스크린 리더가 그 문구를 읽어 줍니다.',
      },
    },
  },
  render: function Render() {
    const [message, setMessage] = useState('아직 저장하지 않았어요.');
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--mg-spacing-3)' }}>
        <div>
          <Button onClick={() => setMessage('저장했어요. 관심 상품에서 볼 수 있어요.')}>
            관심 상품에 저장
          </Button>
        </div>
        <Callout live variant="positive">
          {message}
        </Callout>
      </div>
    );
  },
});

/** 알림 상자는 hover·focus·비활성 상태가 없다. 종류만 나란히 보여 준다. */
export const AllVariants = meta.story({
  name: '종류 모음',
  parameters: { controls: { disable: true } },
  render: () => (
    <StateGrid columns={1}>
      <StateCell label="neutral · 제목 없음">
        <Callout>{body}</Callout>
      </StateCell>
      <StateCell label="neutral · 제목">
        <Callout title="투자 전에 확인해 주세요">{body}</Callout>
      </StateCell>
      <StateCell label="primary">
        <Callout variant="primary" title="알아 두면 좋아요">
          평가일이 휴일이면 다음 영업일에 평가해요.
        </Callout>
      </StateCell>
      <StateCell label="positive">
        <Callout variant="positive" title="조기상환 조건 충족">
          2차 평가일에 조건을 채워 상환될 예정이에요.
        </Callout>
      </StateCell>
      <StateCell label="danger">
        <Callout variant="danger" title="원금 손실 위험">
          {body}
        </Callout>
      </StateCell>
    </StateGrid>
  ),
});
