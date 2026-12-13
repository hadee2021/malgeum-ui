import { useId, type Key, type ReactNode } from 'react';
import { cx, focusRing } from '../../utils/cx.js';

export interface TableColumn<Row> {
  /** 열 이름표(React key). `render`가 없으면 `row[key]`를 칸에 그린다. */
  key: string;
  /** 열 머리 (`<th scope="col">`) */
  header: ReactNode;
  /** 칸 내용. 없으면 `row[key]` */
  render?: (row: Row, rowIndex: number) => ReactNode;
  /** 숫자 열: 오른쪽 정렬 + 고정폭 숫자(tabular-nums). 머리도 오른쪽 정렬된다. */
  numeric?: boolean;
  /** 정렬. 기본은 `start`, `numeric`이면 `end` */
  align?: 'start' | 'end';
}

export interface TableProps<Row> {
  /** 표 제목(`<caption>`). 가로 스크롤 상자의 이름으로도 쓰여서 필수다. */
  caption: ReactNode;
  /** 캡션을 화면에서 숨긴다(스크린 리더는 읽는다). */
  hideCaption?: boolean;
  columns: ReadonlyArray<TableColumn<Row>>;
  rows: ReadonlyArray<Row>;
  /** 첫 열을 행 머리(`<th scope="row">`)로 쓴다. */
  rowHeader?: boolean;
  /** 행 key. 기본은 행 순서 */
  getRowKey?: (row: Row, rowIndex: number) => Key;
  /** 바깥 스크롤 상자의 클래스 */
  className?: string;
}

// 명세 5장 Table
const scrollBox = cx('mg:block mg:max-w-full mg:overflow-x-auto', focusRing);
// break-keep: 한글이 글자 단위로 쪼개지지 않고 띄어쓰기에서만 줄을 바꾼다(좁은 화면에서 "1/차" 방지).
const tableStyle = 'mg:w-full mg:border-collapse mg:break-keep mg:text-small mg:text-text';
const captionStyle = 'mg:pb-2 mg:text-start mg:text-small mg:font-semibold mg:text-ink';
// 칸 위아래 8px. 시안은 좌우 0이지만 칸끼리 붙지 않게 두 번째 칸부터 왼쪽 16px을 둔다.
const cellBase = 'mg:py-2 mg:px-0 mg:not-first:ps-4 mg:align-top';
const headStyle = 'mg:text-caption mg:font-regular mg:text-sub mg:border-b mg:border-line';
const rowStyle = 'mg:border-b mg:border-line mg:last:border-b-0';
const rowHeadStyle = 'mg:font-regular';

function alignStyle(column: Pick<TableColumn<unknown>, 'align' | 'numeric'>): string {
  const align = column.align ?? (column.numeric ? 'end' : 'start');
  return cx(
    align === 'end' ? 'mg:text-end' : 'mg:text-start',
    column.numeric && 'mg:tabular-nums mg:whitespace-nowrap',
  );
}

/**
 * 표. 실제 `<table>`을 그리고, 좁은 화면에서는 감싼 상자가 가로로 스크롤된다.
 * 상자는 `tabindex=0`과 캡션 이름을 가져 키보드(방향키)로도 스크롤할 수 있다.
 */
export function Table<Row>({
  caption,
  hideCaption = false,
  columns,
  rows,
  rowHeader = false,
  getRowKey,
  className,
}: TableProps<Row>) {
  const captionId = `mg-table-${useId()}-caption`;

  return (
    <div
      role="region"
      aria-labelledby={captionId}
      tabIndex={0}
      className={cx(scrollBox, className)}
    >
      <table className={tableStyle}>
        <caption id={captionId} className={hideCaption ? 'mg:sr-only' : captionStyle}>
          {caption}
        </caption>
        <thead>
          <tr>
            {columns.map((column) => (
              <th
                key={column.key}
                scope="col"
                className={cx(cellBase, headStyle, alignStyle(column))}
              >
                {column.header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, rowIndex) => (
            <tr key={getRowKey ? getRowKey(row, rowIndex) : rowIndex} className={rowStyle}>
              {columns.map((column, columnIndex) => {
                const content = column.render
                  ? column.render(row, rowIndex)
                  : ((row as Record<string, unknown>)[column.key] as ReactNode);
                const cellClass = cx(cellBase, alignStyle(column));
                return rowHeader && columnIndex === 0 ? (
                  <th key={column.key} scope="row" className={cx(cellClass, rowHeadStyle)}>
                    {content}
                  </th>
                ) : (
                  <td key={column.key} className={cellClass}>
                    {content}
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
