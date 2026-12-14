import { createRef, useState, type Ref } from 'react';
import { fireEvent, render, screen } from '@testing-library/react';
import { userEvent } from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { expectNoAxeViolations } from '../../test/axe.js';
import { SegmentedControl, type SegmentedControlProps } from './SegmentedControl.js';

const options = [
  { value: 'step', label: '스텝다운' },
  { value: 'lizard', label: '리자드' },
  { value: 'monthly', label: '월지급', disabled: true },
  { value: 'knockout', label: '녹아웃' },
];

function Example(props: Partial<SegmentedControlProps> & { ref?: Ref<HTMLDivElement> }) {
  return <SegmentedControl label="구조 바꿔 보기" options={options} {...props} />;
}

const radio = (name: string) => screen.getByRole('radio', { name });
const checked = () => screen.getByRole('radio', { checked: true });

describe('SegmentedControl', () => {
  describe('역할과 속성', () => {
    it('radiogroup / radio 역할이고 보기는 실제 button(type="button")이다', () => {
      render(<Example defaultValue="step" />);
      expect(screen.getByRole('radiogroup')).toBeInTheDocument();
      const radios = screen.getAllByRole('radio');
      expect(radios).toHaveLength(4);
      for (const r of radios) {
        expect(r.tagName).toBe('BUTTON');
        expect(r).toHaveAttribute('type', 'button');
      }
    });

    it('aria-checked가 고른 보기에만 true', () => {
      render(<Example defaultValue="lizard" />);
      expect(radio('스텝다운')).toHaveAttribute('aria-checked', 'false');
      expect(radio('리자드')).toHaveAttribute('aria-checked', 'true');
      expect(radio('녹아웃')).toHaveAttribute('aria-checked', 'false');
    });

    it('묶음 이름이 보이는 글자와 aria-labelledby로 연결된다', () => {
      render(<Example />);
      const group = screen.getByRole('radiogroup', { name: '구조 바꿔 보기' });
      const label = screen.getByText('구조 바꿔 보기');
      expect(group).toHaveAttribute('aria-labelledby', label.id);
      expect(label).toHaveClass('mg:text-caption', 'mg:text-sub');
    });

    it('이름을 숨겨도 묶음의 이름은 남는다', () => {
      render(<Example hideLabel />);
      expect(screen.getByRole('radiogroup', { name: '구조 바꿔 보기' })).toBeInTheDocument();
      expect(screen.getByText('구조 바꿔 보기')).toHaveClass('mg:sr-only');
    });

    it('같은 화면에 두 묶음이 있어도 이름 id가 겹치지 않는다', () => {
      render(
        <>
          <Example label="가" />
          <Example label="나" />
        </>,
      );
      expect(screen.getByText('가').id).not.toBe(screen.getByText('나').id);
      expect(screen.getByRole('radiogroup', { name: '나' })).toBeInTheDocument();
    });

    it('비활성 보기는 aria-disabled="true"이고 눌러도 선택되지 않는다', async () => {
      const user = userEvent.setup();
      const onChange = vi.fn();
      render(<Example defaultValue="step" onChange={onChange} />);
      expect(radio('월지급')).toHaveAttribute('aria-disabled', 'true');
      expect(radio('스텝다운')).not.toHaveAttribute('aria-disabled');
      await user.click(radio('월지급'));
      expect(onChange).not.toHaveBeenCalled();
      expect(checked()).toBe(radio('스텝다운'));
    });
  });

  describe('로빙 tabindex', () => {
    it('고른 보기만 tabindex=0', () => {
      render(<Example defaultValue="lizard" />);
      expect(radio('스텝다운')).toHaveAttribute('tabindex', '-1');
      expect(radio('리자드')).toHaveAttribute('tabindex', '0');
      expect(radio('월지급')).toHaveAttribute('tabindex', '-1');
      expect(radio('녹아웃')).toHaveAttribute('tabindex', '-1');
    });

    it('고른 것이 없으면 첫 보기가 tabindex=0', () => {
      render(<Example />);
      expect(screen.queryByRole('radio', { checked: true })).not.toBeInTheDocument();
      expect(radio('스텝다운')).toHaveAttribute('tabindex', '0');
      expect(radio('리자드')).toHaveAttribute('tabindex', '-1');
    });

    it('첫 보기가 비활성이면 고를 수 있는 첫 보기가 tabindex=0', () => {
      render(
        <SegmentedControl
          label="기간"
          options={[
            { value: 'a', label: '가', disabled: true },
            { value: 'b', label: '나' },
          ]}
        />,
      );
      expect(radio('가')).toHaveAttribute('tabindex', '-1');
      expect(radio('나')).toHaveAttribute('tabindex', '0');
    });

    it('Tab은 고른 보기로 들어오고, 한 번 더 누르면 묶음 밖으로 나간다', async () => {
      const user = userEvent.setup();
      render(
        <>
          <Example defaultValue="lizard" />
          <button type="button">다음 요소</button>
        </>,
      );
      await user.tab();
      expect(radio('리자드')).toHaveFocus();
      await user.tab();
      expect(screen.getByRole('button', { name: '다음 요소' })).toHaveFocus();
      await user.tab({ shift: true });
      expect(radio('리자드')).toHaveFocus();
    });
  });

  describe('키보드', () => {
    it('→ 로 옮기면 바로 선택되고, 비활성 보기를 건너뛰고, 끝에서 처음으로 돈다', async () => {
      const user = userEvent.setup();
      const onChange = vi.fn();
      render(<Example defaultValue="step" onChange={onChange} />);
      await user.tab();

      await user.keyboard('{ArrowRight}');
      expect(radio('리자드')).toHaveFocus();
      expect(checked()).toBe(radio('리자드'));
      expect(onChange).toHaveBeenLastCalledWith('lizard');

      await user.keyboard('{ArrowRight}'); // 월지급(비활성)을 건너뜀
      expect(radio('녹아웃')).toHaveFocus();
      expect(checked()).toBe(radio('녹아웃'));
      expect(onChange).toHaveBeenLastCalledWith('knockout');

      await user.keyboard('{ArrowRight}'); // 끝 → 처음
      expect(radio('스텝다운')).toHaveFocus();
      expect(checked()).toBe(radio('스텝다운'));
      expect(onChange).toHaveBeenCalledTimes(3);
    });

    it('← 로 이전 보기, 처음에서 끝으로 돌고 비활성 보기를 건너뛴다', async () => {
      const user = userEvent.setup();
      render(<Example defaultValue="step" />);
      await user.tab();
      await user.keyboard('{ArrowLeft}');
      expect(radio('녹아웃')).toHaveFocus();
      expect(checked()).toBe(radio('녹아웃'));
      await user.keyboard('{ArrowLeft}');
      expect(radio('리자드')).toHaveFocus();
      expect(checked()).toBe(radio('리자드'));
    });

    it('↓ 는 →, ↑ 는 ← 와 같다', async () => {
      const user = userEvent.setup();
      render(<Example defaultValue="step" />);
      await user.tab();
      await user.keyboard('{ArrowDown}');
      expect(checked()).toBe(radio('리자드'));
      expect(radio('리자드')).toHaveFocus();
      await user.keyboard('{ArrowUp}');
      expect(checked()).toBe(radio('스텝다운'));
      expect(radio('스텝다운')).toHaveFocus();
    });

    it('옮긴 뒤에는 새로 고른 보기가 tabindex=0', async () => {
      const user = userEvent.setup();
      render(<Example defaultValue="step" />);
      await user.tab();
      await user.keyboard('{ArrowRight}');
      expect(radio('리자드')).toHaveAttribute('tabindex', '0');
      expect(radio('스텝다운')).toHaveAttribute('tabindex', '-1');
    });

    it('고른 것이 없을 때 Space로 선택한다', async () => {
      const user = userEvent.setup();
      const onChange = vi.fn();
      render(<Example onChange={onChange} />);
      await user.tab();
      expect(radio('스텝다운')).toHaveFocus();
      await user.keyboard(' ');
      expect(checked()).toBe(radio('스텝다운'));
      expect(onChange).toHaveBeenCalledWith('step');
    });

    it('다루지 않는 키(글자, Home)는 막지 않는다', () => {
      render(<Example defaultValue="step" />);
      expect(fireEvent.keyDown(radio('스텝다운'), { key: 'a' })).toBe(true);
      expect(fireEvent.keyDown(radio('스텝다운'), { key: 'Home' })).toBe(true);
      expect(checked()).toBe(radio('스텝다운'));
    });
  });

  describe('마우스와 제어 모드', () => {
    it('비제어: 클릭하면 선택되고 onChange가 값을 받는다. 같은 보기를 다시 눌러도 다시 부르지 않는다', async () => {
      const user = userEvent.setup();
      const onChange = vi.fn();
      render(<Example defaultValue="step" onChange={onChange} />);
      await user.click(radio('녹아웃'));
      expect(checked()).toBe(radio('녹아웃'));
      expect(onChange).toHaveBeenCalledWith('knockout');
      await user.click(radio('녹아웃'));
      expect(onChange).toHaveBeenCalledTimes(1);
    });

    it('제어: value가 바뀌어야 선택이 바뀐다', async () => {
      const user = userEvent.setup();
      const onChange = vi.fn();
      const { rerender } = render(<Example value="step" onChange={onChange} />);
      await user.click(radio('리자드'));
      expect(onChange).toHaveBeenCalledWith('lizard');
      expect(checked()).toBe(radio('스텝다운'));

      rerender(<Example value="lizard" onChange={onChange} />);
      expect(checked()).toBe(radio('리자드'));
    });

    it('제어: 부모 상태와 함께 키보드로 움직인다', async () => {
      function Controlled() {
        const [value, setValue] = useState('step');
        return <Example value={value} onChange={setValue} />;
      }
      const user = userEvent.setup();
      render(<Controlled />);
      await user.tab();
      await user.keyboard('{ArrowLeft}');
      expect(checked()).toBe(radio('녹아웃'));
      expect(radio('녹아웃')).toHaveFocus();
    });
  });

  describe('모양', () => {
    it('고른 보기: ink 바탕, 고르지 않은 보기: bg + line-strong + hover surface, 비활성: surface + sub', () => {
      render(<Example defaultValue="step" />);
      expect(radio('스텝다운')).toHaveClass('mg:bg-ink', 'mg:text-bg', 'mg:border-ink');
      expect(radio('리자드')).toHaveClass(
        'mg:bg-bg',
        'mg:text-ink',
        'mg:border-line-strong',
        'mg:hover:bg-surface',
      );
      expect(radio('월지급')).toHaveClass('mg:bg-surface', 'mg:text-sub', 'mg:border-line');
      expect(radio('월지급')).not.toHaveClass('mg:hover:bg-surface');
    });

    it('보기는 44px 이상·좌우 14px·radius-md·body 600·포커스 표시, 묶음은 줄바꿈과 8px 간격', () => {
      render(<Example defaultValue="step" />);
      expect(radio('리자드')).toHaveClass(
        'mg:min-h-11',
        'mg:min-w-11',
        'mg:px-3.5',
        'mg:rounded-md',
        'mg:text-body',
        'mg:font-semibold',
        'mg:focus-visible:outline-primary',
      );
      expect(screen.getByRole('radiogroup')).toHaveClass('mg:flex', 'mg:flex-wrap', 'mg:gap-2');
    });

    it('className·ref·나머지 속성은 바깥 상자에 붙는다', () => {
      const ref = createRef<HTMLDivElement>();
      const { container } = render(<Example ref={ref} className="outer" data-testid="seg" />);
      expect(container.firstChild).toBe(ref.current);
      expect(ref.current).toHaveClass('outer');
      expect(ref.current).toHaveAttribute('data-testid', 'seg');
    });
  });

  it('axe 위반이 없다 (고른 것 있음·없음·이름 숨김)', async () => {
    const { container } = render(
      <div>
        <Example defaultValue="step" />
        <Example label="고른 것 없음" />
        <Example label="숨긴 이름" hideLabel defaultValue="knockout" />
      </div>,
    );
    await expectNoAxeViolations(container);
  });
});
