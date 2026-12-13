import { useState } from 'react';
import { Tab, TabList, TabPanel, Tabs } from 'malgeum-ui';
import preview from '../../.storybook/preview';
import { StateCell, StateGrid } from './StateGrid';

const panelText = {
  margin: 0,
  paddingBlock: 'var(--mg-spacing-4)',
} as const;

/** demo: 상태 모음에서 pseudo-states 애드온이 고를 탭 표시(data-demo 속성) */
function ProductTabs({ demo }: { demo?: { tab: string; state: 'hover' | 'focus' } }) {
  const mark = (value: string) => (demo?.tab === value ? { 'data-demo': demo.state } : {});
  return (
    <Tabs defaultValue="summary">
      <TabList aria-label="상품 정보">
        <Tab value="summary" {...mark('summary')}>
          요약
        </Tab>
        <Tab value="structure" {...mark('structure')}>
          구조
        </Tab>
        <Tab value="risk">위험</Tab>
        <Tab value="fee">수수료</Tab>
      </TabList>
      <TabPanel value="summary">
        <p style={panelText}>상품의 핵심 조건을 한눈에 봅니다.</p>
      </TabPanel>
      <TabPanel value="structure">
        <p style={panelText}>기초자산과 상환 조건이 어떻게 맞물리는지 봅니다.</p>
      </TabPanel>
      <TabPanel value="risk">
        <p style={panelText}>원금 손실이 생길 수 있는 조건을 봅니다.</p>
      </TabPanel>
      <TabPanel value="fee">
        <p style={panelText}>판매·운용 보수를 봅니다.</p>
      </TabPanel>
    </Tabs>
  );
}

const meta = preview.meta({
  title: '부품/Tabs',
  component: Tabs,
  parameters: {
    controls: { disable: true },
    docs: {
      description: {
        component:
          'WAI-ARIA Tabs 패턴(가로, 자동 활성화). ←/→로 옮기면 바로 선택되고(끝에서 처음으로 돎), ' +
          'Home/End로 처음·마지막 탭, Tab 키는 탭 목록 → 열린 패널로 갑니다. 선택된 탭만 Tab 키로 들어옵니다(로빙 tabindex). ' +
          '`"use client"`가 붙어 있어 Next 서버 컴포넌트 페이지에서 그대로 쓸 수 있습니다.',
      },
    },
  },
});

export const Default = meta.story({
  name: '기본',
  render: () => <ProductTabs />,
});

export const Controlled = meta.story({
  name: '제어 모드',
  parameters: {
    docs: {
      description: {
        story: '`value`와 `onValueChange`로 선택을 쓰는 쪽이 관리합니다.',
      },
    },
  },
  render: function Render() {
    const [value, setValue] = useState('week');
    return (
      <div>
        <Tabs value={value} onValueChange={setValue}>
          <TabList aria-label="기간">
            <Tab value="week">1주</Tab>
            <Tab value="month">1개월</Tab>
            <Tab value="year">1년</Tab>
          </TabList>
          <TabPanel value="week">
            <p style={panelText}>최근 1주</p>
          </TabPanel>
          <TabPanel value="month">
            <p style={panelText}>최근 1개월</p>
          </TabPanel>
          <TabPanel value="year">
            <p style={panelText}>최근 1년</p>
          </TabPanel>
        </Tabs>
        <p style={{ margin: 0, color: 'var(--mg-color-sub)', fontSize: 'var(--mg-text-caption)' }}>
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
    pseudo: {
      hover: ['[data-demo="hover"]'],
      focusVisible: ['[data-demo="focus"]'],
    },
  },
  render: () => (
    <StateGrid columns={1}>
      <StateCell label="기본: 선택(요약) · 선택 안 됨(나머지)">
        <ProductTabs />
      </StateCell>
      <StateCell label="선택 안 된 탭 hover(구조)">
        <ProductTabs demo={{ tab: 'structure', state: 'hover' }} />
      </StateCell>
      <StateCell label="선택된 탭 focus(키보드)">
        <ProductTabs demo={{ tab: 'summary', state: 'focus' }} />
      </StateCell>
    </StateGrid>
  ),
});
