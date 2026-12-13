import { render, screen, within } from '@testing-library/react';
import { userEvent } from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { expectNoAxeViolations } from '../../test/axe.js';
import { Table, type TableColumn } from './Table.js';

interface Row {
  name: string;
  rate: number;
  term: string;
}

const rows: Row[] = [
  { name: '1차 평가', rate: 90, term: '6개월' },
  { name: '2차 평가', rate: 90, term: '12개월' },
  { name: '3차 평가', rate: 85, term: '18개월' },
];

const columns: TableColumn<Row>[] = [
  { key: 'name', header: '회차' },
  { key: 'rate', header: '상환 기준(%)', numeric: true },
  { key: 'term', header: '시점', render: (row) => <em>{row.term}</em> },
];

describe('Table', () => {
  it('실제 table 요소이고 caption이 표 이름이 된다', () => {
    render(<Table caption="조기상환 일정" columns={columns} rows={rows} />);
    const table = screen.getByRole('table', { name: '조기상환 일정' });
    expect(table.tagName).toBe('TABLE');
    expect(table.querySelector('caption')).toHaveTextContent('조기상환 일정');
  });

  it('열 머리는 <th scope="col">', () => {
    render(<Table caption="일정" columns={columns} rows={rows} />);
    const headers = screen.getAllByRole('columnheader');
    expect(headers.map((h) => h.textContent)).toEqual(['회차', '상환 기준(%)', '시점']);
    for (const h of headers) {
      expect(h.tagName).toBe('TH');
      expect(h).toHaveAttribute('scope', 'col');
    }
  });

  it('rowHeader면 첫 열이 <th scope="row">, 아니면 <td>', () => {
    const { rerender } = render(<Table caption="일정" columns={columns} rows={rows} />);
    expect(screen.queryAllByRole('rowheader')).toHaveLength(0);

    rerender(<Table caption="일정" columns={columns} rows={rows} rowHeader />);
    const rowHeaders = screen.getAllByRole('rowheader');
    expect(rowHeaders.map((h) => h.textContent)).toEqual(['1차 평가', '2차 평가', '3차 평가']);
    expect(rowHeaders[0]).toHaveAttribute('scope', 'row');
    // 행 머리가 칸 이름으로 이어진다
    const firstRow = screen.getAllByRole('row')[1]!;
    expect(within(firstRow).getByRole('cell', { name: '90' })).toBeInTheDocument();
  });

  it('render가 없으면 row[key], 있으면 render 결과를 그린다', () => {
    render(<Table caption="일정" columns={columns} rows={rows} />);
    expect(screen.getByRole('cell', { name: '85' })).toBeInTheDocument();
    expect(screen.getByText('18개월').tagName).toBe('EM');
  });

  it('숫자 열은 머리와 칸 모두 오른쪽 정렬 + tabular-nums', () => {
    render(<Table caption="일정" columns={columns} rows={rows} />);
    expect(screen.getByRole('columnheader', { name: '상환 기준(%)' })).toHaveClass(
      'mg:text-end',
      'mg:tabular-nums',
    );
    expect(screen.getAllByRole('cell', { name: '90' })[0]).toHaveClass(
      'mg:text-end',
      'mg:tabular-nums',
    );
    expect(screen.getByRole('columnheader', { name: '회차' })).toHaveClass('mg:text-start');
  });

  it('align으로 숫자 아닌 열도 오른쪽 정렬할 수 있다', () => {
    render(
      <Table
        caption="일정"
        columns={[{ key: 'term', header: '시점', align: 'end' }]}
        rows={rows}
      />,
    );
    const header = screen.getByRole('columnheader', { name: '시점' });
    expect(header).toHaveClass('mg:text-end');
    expect(header).not.toHaveClass('mg:tabular-nums');
  });

  it('모양: 머리 caption·sub, 칸 위아래 8px, 줄마다 아래 선(마지막 줄 제외)', () => {
    render(<Table caption="일정" columns={columns} rows={rows} />);
    expect(screen.getByRole('table')).toHaveClass('mg:text-small', 'mg:border-collapse');
    expect(screen.getByRole('columnheader', { name: '회차' })).toHaveClass(
      'mg:text-caption',
      'mg:text-sub',
      'mg:py-2',
      'mg:border-b',
    );
    const bodyRow = screen.getAllByRole('row')[1]!;
    expect(bodyRow).toHaveClass('mg:border-b', 'mg:border-line', 'mg:last:border-b-0');
  });

  it('캡션을 숨겨도 표와 스크롤 상자의 이름은 남는다', () => {
    render(<Table caption="조기상환 일정" hideCaption columns={columns} rows={rows} />);
    expect(screen.getByRole('table', { name: '조기상환 일정' })).toBeInTheDocument();
    expect(screen.getByRole('region', { name: '조기상환 일정' })).toBeInTheDocument();
    expect(screen.getByText('조기상환 일정')).toHaveClass('mg:sr-only');
  });

  it('가로 스크롤 상자: 이름 있는 region, tabindex=0, Tab으로 들어간다', async () => {
    const user = userEvent.setup();
    render(<Table caption="조기상환 일정" columns={columns} rows={rows} className="extra" />);
    const region = screen.getByRole('region', { name: '조기상환 일정' });
    expect(region).toHaveAttribute('tabindex', '0');
    expect(region).toHaveClass('mg:overflow-x-auto', 'mg:focus-visible:outline-primary', 'extra');
    await user.tab();
    expect(region).toHaveFocus();
  });

  it('getRowKey를 쓰면 행 순서가 바뀌어도 그대로 그린다', () => {
    const { rerender } = render(
      <Table caption="일정" columns={columns} rows={rows} getRowKey={(r) => r.name} />,
    );
    rerender(
      <Table
        caption="일정"
        columns={columns}
        rows={[...rows].reverse()}
        getRowKey={(r) => r.name}
      />,
    );
    const firstCells = screen
      .getAllByRole('row')
      .slice(1)
      .map((r) => r.firstChild?.textContent);
    expect(firstCells).toEqual(['3차 평가', '2차 평가', '1차 평가']);
  });

  it('axe 위반이 없다 (기본, 행 머리, 캡션 숨김)', async () => {
    const { container } = render(
      <div>
        <Table caption="기본" columns={columns} rows={rows} />
        <Table caption="행 머리" columns={columns} rows={rows} rowHeader />
        <Table caption="캡션 숨김" hideCaption columns={columns} rows={rows} />
      </div>,
    );
    await expectNoAxeViolations(container);
  });
});
