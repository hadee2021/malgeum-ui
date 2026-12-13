import { Chip } from 'malgeum-ui';
import preview from '../../.storybook/preview';
import { StateCell, StateGrid } from './StateGrid';

const meta = preview.meta({
  title: '부품/Chip',
  component: Chip,
  args: { children: '조기상환', variant: 'neutral' },
  argTypes: {
    variant: { control: 'inline-radio', options: ['neutral', 'primary', 'positive', 'danger'] },
  },
  parameters: {
    docs: {
      description: {
        component:
          '누를 수 없는 이름표(`<span>`)입니다. 클릭·선택·삭제 기능이 없고 Tab 순서에 들어가지 않습니다. ' +
          '색만으로 뜻을 전하지 않도록 글자가 뜻을 담게 써 주세요(예: "손실 위험").',
      },
    },
  },
});

export const Neutral = meta.story({ name: '중립(neutral)' });

export const Primary = meta.story({
  name: '강조(primary)',
  args: { variant: 'primary', children: '추천' },
});

export const Positive = meta.story({
  name: '긍정(positive)',
  args: { variant: 'positive', children: '상환 완료' },
});

export const Danger = meta.story({
  name: '경고(danger)',
  args: { variant: 'danger', children: '손실 위험' },
});

/** 칩은 상태(hover·focus·비활성)가 없다. 종류만 나란히 보여 준다. */
export const AllVariants = meta.story({
  name: '종류 모음',
  parameters: { controls: { disable: true } },
  render: () => (
    <StateGrid>
      <StateCell label="neutral">
        <Chip>조기상환</Chip>
      </StateCell>
      <StateCell label="primary">
        <Chip variant="primary">추천</Chip>
      </StateCell>
      <StateCell label="positive">
        <Chip variant="positive">상환 완료</Chip>
      </StateCell>
      <StateCell label="danger">
        <Chip variant="danger">손실 위험</Chip>
      </StateCell>
    </StateGrid>
  ),
});
