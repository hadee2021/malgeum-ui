import { createRef, useState } from 'react';
import { render, screen } from '@testing-library/react';
import { userEvent } from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { expectNoAxeViolations } from '../../test/axe.js';
import { Callout } from './Callout.js';

describe('Callout', () => {
  it('기본은 role이 없는 div(항상 보이는 안내)', () => {
    render(<Callout data-testid="c">원금 손실이 생길 수 있어요.</Callout>);
    const callout = screen.getByTestId('c');
    expect(callout.tagName).toBe('DIV');
    expect(callout).not.toHaveAttribute('role');
    expect(screen.queryByRole('status')).toBeNull();
  });

  it('live면 role="status"', () => {
    render(<Callout live>저장했어요.</Callout>);
    expect(screen.getByRole('status')).toHaveTextContent('저장했어요.');
  });

  it('live 상자의 내용이 바뀌면 같은 status 안에서 바뀐다', async () => {
    function Example() {
      const [message, setMessage] = useState('');
      return (
        <>
          <button type="button" onClick={() => setMessage('저장했어요.')}>
            저장
          </button>
          <Callout live>{message}</Callout>
        </>
      );
    }
    const user = userEvent.setup();
    render(<Example />);
    const status = screen.getByRole('status');
    expect(status).toHaveTextContent('');
    await user.click(screen.getByRole('button'));
    expect(screen.getByRole('status')).toBe(status);
    expect(status).toHaveTextContent('저장했어요.');
  });

  it('제목은 본문 위에 따로, ink 700으로 보인다', () => {
    render(
      <Callout data-testid="c" title="확인해 주세요">
        <span>본문</span>
      </Callout>,
    );
    const callout = screen.getByTestId('c');
    const title = screen.getByText('확인해 주세요');
    expect(callout.firstChild).toBe(title);
    expect(title.tagName).toBe('P');
    expect(title).toHaveClass('mg:font-bold', 'mg:text-ink', 'mg:m-0');
  });

  it('title은 HTML title 속성(툴팁)으로 새지 않는다', () => {
    render(
      <Callout data-testid="c" title="제목">
        본문
      </Callout>,
    );
    expect(screen.getByTestId('c')).not.toHaveAttribute('title');
  });

  it('키보드 Tab 순서에 들어가지 않는다(안의 링크는 들어간다)', async () => {
    const user = userEvent.setup();
    render(
      <Callout title="안내">
        자세한 내용은 <a href="#doc">설명서</a>를 보세요.
      </Callout>,
    );
    await user.tab();
    expect(screen.getByRole('link', { name: '설명서' })).toHaveFocus();
  });

  it.each([
    ['neutral', 'mg:bg-surface'],
    ['primary', 'mg:bg-primary-weak'],
    ['positive', 'mg:bg-positive-weak'],
    ['danger', 'mg:bg-danger-weak'],
  ] as const)('%s: 바탕 %s, 글자 text', (variant, bg) => {
    render(
      <Callout data-testid="c" variant={variant}>
        본문
      </Callout>,
    );
    expect(screen.getByTestId('c')).toHaveClass(
      bg,
      'mg:text-text',
      'mg:text-small',
      'mg:rounded-md',
      'mg:px-3.5',
      'mg:py-3',
    );
  });

  it('className과 ref를 넘긴다', () => {
    const ref = createRef<HTMLDivElement>();
    render(
      <Callout ref={ref} data-testid="c" className="extra">
        본문
      </Callout>,
    );
    expect(screen.getByTestId('c')).toHaveClass('extra', 'mg:bg-surface');
    expect(ref.current).toBe(screen.getByTestId('c'));
  });

  it('axe 위반이 없다 (모든 종류, 제목, live)', async () => {
    const { container } = render(
      <div>
        <Callout>중립</Callout>
        <Callout variant="primary" title="강조">
          본문
        </Callout>
        <Callout variant="positive" title="완료">
          본문
        </Callout>
        <Callout variant="danger" title="경고" live>
          본문
        </Callout>
      </div>,
    );
    await expectNoAxeViolations(container);
  });
});
