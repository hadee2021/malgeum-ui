import { useState } from 'react';
import { Slider } from 'malgeum-ui';
import preview from '../../.storybook/preview';
import { StateCell, StateGrid } from './StateGrid';

const percent = (value: number) => `${value}%`;

const meta = preview.meta({
  title: '부품/Slider',
  component: Slider,
  args: { label: '밝기', defaultValue: 40 },
  argTypes: {
    label: { control: 'text' },
    description: { control: 'text' },
    value: { control: false },
    formatValue: { control: false },
  },
  decorators: [
    // 슬라이더는 폭 100%라 문서 화면에서는 폭을 줄여 보여 준다(상태 모음은 제외).
    (Story, { parameters }) =>
      parameters.wide ? (
        <Story />
      ) : (
        <div style={{ maxWidth: '22rem' }}>
          <Story />
        </div>
      ),
  ],
  parameters: {
    docs: {
      description: {
        component:
          '실제 `<input type="range">`입니다. 키보드(←/→/↑/↓, Home/End, PageUp/PageDown)는 브라우저 기본 동작 그대로입니다. ' +
          '라벨(왼쪽)과 현재 값(오른쪽) → 슬라이더 → 도움말. 라벨은 필수이고 `<label for>`로 연결됩니다. ' +
          '누르는 영역은 높이 44px이고, 채워진 막대와 손잡이는 Chrome·Firefox·Safari에서 같은 모양입니다. ' +
          '`onChange`는 숫자를 받습니다. `className`은 바깥 상자, 나머지 속성은 `<input>`에 붙습니다.',
      },
    },
  },
});

export const Default = meta.story({ name: '기본' });

export const WithFormattedValue = meta.story({
  name: '값 표시',
  args: {
    label: '1차 평가일 수준',
    min: 30,
    max: 130,
    defaultValue: 89,
    formatValue: percent,
  },
  parameters: {
    docs: {
      description: {
        story:
          '`formatValue`가 돌려준 글자("89%")가 화면의 현재 값과 `aria-valuetext`에 함께 쓰입니다.',
      },
    },
  },
});

export const HiddenValue = meta.story({
  name: '값 숨김',
  args: { label: '음량', defaultValue: 60, formatValue: percent, showValue: false },
  parameters: {
    docs: {
      description: {
        story:
          '`showValue={false}`. 값이 화면에 보이지 않아도 스크린 리더는 `aria-valuetext`("60%")로 읽습니다.',
      },
    },
  },
});

export const WithDescription = meta.story({
  name: '도움말',
  args: {
    label: '1차 평가일 수준',
    min: 30,
    max: 130,
    defaultValue: 89,
    formatValue: percent,
    description: '30%에서 130%까지 1% 단위로 고를 수 있어요.',
  },
});

export const Disabled = meta.story({
  name: '비활성',
  args: { disabled: true, defaultValue: 40 },
});

export const HiddenLabel = meta.story({
  name: '라벨 숨김',
  args: { label: '음량', hideLabel: true, defaultValue: 60 },
  parameters: {
    docs: {
      description: {
        story: '라벨이 화면에 보이지 않아도 스크린 리더는 "음량"으로 읽습니다.',
      },
    },
  },
});

export const Step = meta.story({
  name: '범위와 단계',
  args: {
    label: '배율',
    min: 0,
    max: 2,
    step: 0.25,
    defaultValue: 1,
    formatValue: (v) => `${v}배`,
  },
});

export const Controlled = meta.story({
  name: '제어 모드',
  parameters: {
    docs: {
      description: {
        story: '`value`와 `onChange`로 값을 쓰는 쪽이 관리합니다. `onChange`는 숫자를 받습니다.',
      },
    },
  },
  render: function Render() {
    const [value, setValue] = useState(89);
    return (
      <div>
        <Slider
          label="1차 평가일 수준"
          min={30}
          max={130}
          value={value}
          onChange={setValue}
          formatValue={percent}
        />
        <p style={{ margin: 0, color: 'var(--mg-color-sub)', fontSize: 'var(--mg-text-caption)' }}>
          현재 value: <code>{value}</code> ({typeof value})
        </p>
      </div>
    );
  },
});

/** 상태를 고정해서 보여 준다. focus는 pseudo-states 애드온이 강제로 켠다. 슬라이더는 hover 모양이 없다. */
export const AllStates = meta.story({
  name: '상태 모음',
  parameters: {
    wide: true,
    controls: { disable: true },
    pseudo: { hover: ['#sl-hover'], focusVisible: ['#sl-focus'] },
  },
  render: () => (
    <StateGrid columns={3} cellMax="18rem">
      <StateCell label="기본">
        <Slider label="수준" defaultValue={40} formatValue={percent} />
      </StateCell>
      <StateCell label="hover (모양 변화 없음)">
        <Slider id="sl-hover" label="수준" defaultValue={40} formatValue={percent} />
      </StateCell>
      <StateCell label="focus(키보드): 손잡이에 외곽선">
        <Slider id="sl-focus" label="수준" defaultValue={40} formatValue={percent} />
      </StateCell>
      <StateCell label="최솟값">
        <Slider label="수준" defaultValue={0} formatValue={percent} />
      </StateCell>
      <StateCell label="최댓값">
        <Slider label="수준" defaultValue={100} formatValue={percent} />
      </StateCell>
      <StateCell label="비활성">
        <Slider label="수준" defaultValue={40} formatValue={percent} disabled />
      </StateCell>
      <StateCell label="도움말">
        <Slider label="수준" defaultValue={40} formatValue={percent} description="도움말 문구" />
      </StateCell>
      <StateCell label="값 숨김">
        <Slider label="수준" defaultValue={40} formatValue={percent} showValue={false} />
      </StateCell>
      <StateCell label="라벨 숨김">
        <Slider label="수준" hideLabel defaultValue={40} formatValue={percent} />
      </StateCell>
    </StateGrid>
  ),
});
