import { createRef } from 'react';
import { render, screen } from '@testing-library/react';
import { userEvent } from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { expectNoAxeViolations } from '../../test/axe.js';
import { Chip } from './Chip.js';

describe('Chip', () => {
  it('누를 수 없는 span이다 (역할·tabindex 없음)', () => {
    render(<Chip>조기상환</Chip>);
    const chip = screen.getByText('조기상환');
    expect(chip.tagName).toBe('SPAN');
    expect(chip).not.toHaveAttribute('role');
    expect(chip).not.toHaveAttribute('tabindex');
    expect(screen.queryByRole('button')).toBeNull();
  });

  it('키보드 Tab 순서에 들어가지 않는다', async () => {
    const user = userEvent.setup();
    render(
      <>
        <Chip>이름표</Chip>
        <button type="button">다음</button>
      </>,
    );
    await user.tab();
    expect(screen.getByRole('button')).toHaveFocus();
  });

  it.each([
    ['neutral', ['mg:bg-neutral-weak', 'mg:text-text', 'mg:font-regular']],
    ['primary', ['mg:bg-primary-weak', 'mg:text-primary', 'mg:font-semibold']],
    ['positive', ['mg:bg-positive-weak', 'mg:text-positive', 'mg:font-semibold']],
    ['danger', ['mg:bg-danger-weak', 'mg:text-danger', 'mg:font-semibold']],
  ] as const)('%s: 바탕·글자·굵기', (variant, classes) => {
    render(<Chip variant={variant}>{variant}</Chip>);
    expect(screen.getByText(variant)).toHaveClass(
      ...classes,
      'mg:rounded-sm',
      'mg:px-2.5',
      'mg:py-0.5',
      'mg:text-caption',
    );
  });

  it('기본 종류는 neutral, className과 ref를 넘긴다', () => {
    const ref = createRef<HTMLSpanElement>();
    render(
      <Chip ref={ref} className="extra">
        기본
      </Chip>,
    );
    const chip = screen.getByText('기본');
    expect(chip).toHaveClass('mg:bg-neutral-weak', 'extra');
    expect(ref.current).toBe(chip);
  });

  it('axe 위반이 없다 (모든 종류)', async () => {
    const { container } = render(
      <p>
        <Chip>중립</Chip> <Chip variant="primary">강조</Chip> <Chip variant="positive">상환</Chip>{' '}
        <Chip variant="danger">손실 위험</Chip>
      </p>,
    );
    await expectNoAxeViolations(container);
  });
});
