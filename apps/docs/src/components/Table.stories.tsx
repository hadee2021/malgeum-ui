import type { ReactNode } from 'react';
import { Chip, Table, type TableColumn } from 'malgeum-ui';
import preview from '../../.storybook/preview';
import { StateCell, StateGrid } from './StateGrid';

interface Schedule {
  round: string;
  date: string;
  barrier: number;
  coupon: string;
  status: 'done' | 'next' | 'later';
}

const rows: Schedule[] = [
  { round: '1차', date: '2026-06-15', barrier: 90, coupon: '3.10', status: 'done' },
  { round: '2차', date: '2026-12-15', barrier: 90, coupon: '6.20', status: 'next' },
  { round: '3차', date: '2027-06-15', barrier: 85, coupon: '9.30', status: 'later' },
  { round: '4차', date: '2027-12-15', barrier: 85, coupon: '12.40', status: 'later' },
];

const statusChip: Record<Schedule['status'], ReactNode> = {
  done: <Chip variant="positive">지남</Chip>,
  next: <Chip variant="primary">다음</Chip>,
  later: <Chip>예정</Chip>,
};

const columns: TableColumn<Schedule>[] = [
  { key: 'round', header: '회차' },
  { key: 'date', header: '평가일', numeric: true },
  { key: 'barrier', header: '상환 기준(%)', numeric: true },
  { key: 'coupon', header: '누적 수익(%)', numeric: true },
  { key: 'status', header: '상태', render: (row) => statusChip[row.status] },
];

const meta = preview.meta({
  title: '부품/Table',
  component: Table<Schedule>,
  args: { caption: '조기상환 일정', columns, rows },
  argTypes: {
    columns: { control: false },
    rows: { control: false },
  },
  parameters: {
    docs: {
      description: {
        component:
          '실제 `<table>`을 그립니다. 열 머리는 `<th scope="col">`, `rowHeader`면 첫 열이 `<th scope="row">`입니다. ' +
          '`numeric` 열은 머리와 칸 모두 오른쪽 정렬 + 고정폭 숫자입니다. ' +
          '감싼 상자가 좁은 화면에서 가로로 스크롤되고, `tabindex=0`과 캡션 이름이 있어 키보드(방향키)로도 스크롤됩니다.',
      },
    },
  },
});

export const Default = meta.story({ name: '기본' });

export const RowHeader = meta.story({
  name: '행 머리',
  args: { rowHeader: true },
  parameters: {
    docs: {
      description: { story: '첫 열(회차)이 행 머리라서 각 칸을 "2차, 상환 기준 90"처럼 읽습니다.' },
    },
  },
});

export const HiddenCaption = meta.story({
  name: '캡션 숨김',
  args: { hideCaption: true },
  parameters: {
    docs: {
      description: { story: '캡션은 화면에서만 숨고 표와 스크롤 상자의 이름으로 남습니다.' },
    },
  },
});

export const Narrow = meta.story({
  name: '좁은 화면(가로 스크롤)',
  decorators: [
    (Story) => (
      <div style={{ maxWidth: '20rem' }}>
        <Story />
      </div>
    ),
  ],
  parameters: {
    docs: {
      description: {
        story: '상자를 Tab으로 고른 뒤 ←/→로 스크롤할 수 있습니다.',
      },
    },
  },
});

/** 스크롤 상자 focus를 pseudo-states 애드온으로 고정해 보여 준다. */
export const AllStates = meta.story({
  name: '상태 모음',
  parameters: {
    controls: { disable: true },
    pseudo: { focusVisible: ['.demo-focus'] },
  },
  render: () => (
    <StateGrid columns={1}>
      <StateCell label="기본">
        <Table caption="조기상환 일정" columns={columns} rows={rows} />
      </StateCell>
      <StateCell label="스크롤 상자 focus(키보드)">
        <div style={{ maxWidth: '20rem' }}>
          <Table
            caption="조기상환 일정(좁은 화면)"
            columns={columns}
            rows={rows}
            className="demo-focus"
          />
        </div>
      </StateCell>
    </StateGrid>
  ),
});
