import { useState } from 'react';
import { SegmentedControl } from 'malgeum-ui';
import preview from '../../.storybook/preview';
import { StateCell, StateGrid } from './StateGrid';

const periods = [
  { value: 'week', label: '1주' },
  { value: 'month', label: '1개월' },
  { value: 'year', label: '1년' },
];

const meta = preview.meta({
  title: '부품/SegmentedControl',
  component: SegmentedControl,
  args: { label: '기간', options: periods, defaultValue: 'month' },
  argTypes: {
    label: { control: 'text' },
    value: { control: false },
  },
  parameters: {
    docs: {
      description: {
        component:
          '여러 보기 중 **하나를 골라 화면의 내용을 바꾸는** 버튼 묶음입니다(WAI-ARIA 라디오 그룹 패턴). ' +
          '동작을 실행하는 Button, 패널을 바꾸는 Tabs와 구분해서 씁니다. ' +
          '←/→/↑/↓로 옮기면 바로 선택되고(끝에서 처음으로 돎), Space로 선택, 고른 보기만 Tab 키로 들어옵니다(로빙 tabindex). ' +
          '묶음의 이름(`label`)은 필수이고 `aria-labelledby`로 연결됩니다.',
      },
    },
  },
});

export const Default = meta.story({ name: '기본' });

export const NoSelection = meta.story({
  name: '고른 것 없음',
  args: { defaultValue: undefined },
  parameters: {
    docs: {
      description: {
        story: '고른 보기가 없으면 Tab 키는 첫 보기로 들어오고, Space나 방향키로 고릅니다.',
      },
    },
  },
});

export const WithDisabledOption = meta.story({
  name: '비활성 보기',
  args: {
    label: '구조 바꿔 보기',
    defaultValue: 'step',
    options: [
      { value: 'step', label: '스텝다운' },
      { value: 'lizard', label: '리자드' },
      { value: 'monthly', label: '월지급', disabled: true },
      { value: 'knockout', label: '녹아웃' },
    ],
  },
  parameters: {
    docs: {
      description: {
        story: '비활성 보기는 `aria-disabled="true"`이고, 방향키가 건너뜁니다.',
      },
    },
  },
});

export const Wrapping = meta.story({
  name: '보기가 많을 때(줄 넘김)',
  args: {
    label: '기초자산',
    defaultValue: 'kospi200',
    options: [
      { value: 'kospi200', label: 'KOSPI 200' },
      { value: 'sp500', label: 'S&P 500' },
      { value: 'eurostoxx50', label: 'EURO STOXX 50' },
      { value: 'nikkei225', label: 'Nikkei 225' },
      { value: 'hscei', label: 'HSCEI' },
      { value: 'nasdaq100', label: 'NASDAQ 100' },
      { value: 'dax', label: 'DAX' },
    ],
  },
  decorators: [
    (Story) => (
      <div style={{ maxWidth: '24rem' }}>
        <Story />
      </div>
    ),
  ],
  parameters: {
    docs: {
      description: {
        story: '자리가 모자라면 다음 줄로 넘어갑니다. 줄 사이 간격도 8px입니다.',
      },
    },
  },
});

export const HiddenLabel = meta.story({
  name: '라벨 숨김',
  args: { hideLabel: true },
  parameters: {
    docs: {
      description: {
        story: '이름이 화면에 보이지 않아도 스크린 리더는 묶음을 "기간"으로 읽습니다.',
      },
    },
  },
});

export const Controlled = meta.story({
  name: '제어 모드',
  parameters: {
    docs: {
      description: {
        story: '`value`와 `onChange`로 선택을 쓰는 쪽이 관리합니다.',
      },
    },
  },
  render: function Render() {
    const [value, setValue] = useState('week');
    return (
      <div>
        <SegmentedControl label="기간" options={periods} value={value} onChange={setValue} />
        <p
          style={{
            margin: 'var(--mg-spacing-2) 0 0',
            color: 'var(--mg-color-sub)',
            fontSize: 'var(--mg-text-caption)',
          }}
        >
          현재 value: <code>{value}</code>
        </p>
      </div>
    );
  },
});

/** 상태를 고정해서 보여 준다. hover·focus는 pseudo-states 애드온이 강제로 켠다. */
export const AllStates = meta.story({
  name: '상태 모음',
  parameters: {
    controls: { disable: true },
    pseudo: {
      hover: ['#sg-hover [role="radio"][aria-checked="false"]:nth-of-type(2)'],
      focusVisible: [
        '#sg-focus-checked [aria-checked="true"]',
        '#sg-focus-unchecked [role="radio"]:nth-of-type(2)',
      ],
    },
  },
  render: () => (
    <StateGrid columns={2}>
      <StateCell label="기본: 고른 보기(1개월) · 고르지 않은 보기">
        <SegmentedControl label="기간" options={periods} defaultValue="month" />
      </StateCell>
      <StateCell label="고른 것 없음">
        <SegmentedControl label="기간" options={periods} />
      </StateCell>
      <StateCell label="고르지 않은 보기 hover(1개월)">
        <SegmentedControl id="sg-hover" label="기간" options={periods} defaultValue="week" />
      </StateCell>
      <StateCell label="비활성 보기(1년)">
        <SegmentedControl
          label="기간"
          defaultValue="week"
          options={[...periods.slice(0, 2), { value: 'year', label: '1년', disabled: true }]}
        />
      </StateCell>
      <StateCell label="고른 보기 focus(키보드)">
        <SegmentedControl
          id="sg-focus-checked"
          label="기간"
          options={periods}
          defaultValue="month"
        />
      </StateCell>
      <StateCell label="고르지 않은 보기 focus(키보드)">
        <SegmentedControl
          id="sg-focus-unchecked"
          label="기간"
          options={periods}
          defaultValue="week"
        />
      </StateCell>
      <StateCell label="라벨 숨김">
        <SegmentedControl label="기간" hideLabel options={periods} defaultValue="month" />
      </StateCell>
    </StateGrid>
  ),
});
