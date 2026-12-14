import { createRef, useState } from 'react';
import { fireEvent, render, screen } from '@testing-library/react';
import { userEvent } from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { expectNoAxeViolations } from '../../test/axe.js';
import { Slider } from './Slider.js';

/*
 * 방향키·Home·End로 값이 바뀌는 것은 <input type="range">의 브라우저 기본 동작이다(명세 5-2).
 * jsdom은 이 기본 동작을 구현하지 않으므로, 여기서는 브라우저가 키를 처리한 뒤 내는
 * 것과 같은 변경 이벤트로 "값이 바뀌면 부품이 어떻게 반응하는지"를 확인한다.
 * 키 입력은 브라우저 기본 동작이며, 배포 전에 실제 브라우저(Chromium·Firefox·WebKit)에서 스토리로 수동 확인한다.
 */
const slider = (name: string) => screen.getByRole('slider', { name });
const setValue = (el: HTMLElement, value: number) =>
  fireEvent.change(el, { target: { value: String(value) } });

describe('Slider', () => {
  describe('요소와 이름', () => {
    it('실제 <input type="range">이고 라벨이 <label for>로 연결된다', () => {
      render(<Slider label="밝기" />);
      const input = slider('밝기');
      expect(input.tagName).toBe('INPUT');
      expect(input).toHaveAttribute('type', 'range');
      const label = screen.getByText('밝기');
      expect(label.tagName).toBe('LABEL');
      expect(label).toHaveAttribute('for', input.id);
    });

    it('기본 범위는 0~100, 1 단위이고 값이 없으면 min에서 시작한다', () => {
      render(<Slider label="밝기" />);
      const input = slider('밝기');
      expect(input).toHaveAttribute('min', '0');
      expect(input).toHaveAttribute('max', '100');
      expect(input).toHaveAttribute('step', '1');
      expect(input).toHaveValue('0');
    });

    it('min·max·step·defaultValue를 입력 요소에 넘긴다', () => {
      render(<Slider label="수준" min={30} max={130} step={5} defaultValue={90} />);
      const input = slider('수준');
      expect(input).toHaveAttribute('min', '30');
      expect(input).toHaveAttribute('max', '130');
      expect(input).toHaveAttribute('step', '5');
      expect(input).toHaveValue('90');
    });

    it('라벨을 숨겨도 접근 가능한 이름은 남는다', () => {
      render(<Slider label="음량" hideLabel />);
      expect(slider('음량')).toBeInTheDocument();
      expect(screen.getByText('음량')).toHaveClass('mg:sr-only');
    });

    it('여러 개를 그려도 id가 겹치지 않고, id를 직접 줄 수 있다', () => {
      render(
        <>
          <Slider label="가" />
          <Slider label="나" />
          <Slider label="다" id="level" description="도움말" />
        </>,
      );
      expect(slider('가').id).not.toBe(slider('나').id);
      expect(slider('다').id).toBe('level');
      expect(slider('다')).toHaveAttribute('aria-describedby', 'level-description');
    });
  });

  describe('값 바꾸기', () => {
    it('비제어: 값이 바뀌면 화면의 값도 바뀌고 onChange가 숫자를 받는다', () => {
      const onChange = vi.fn();
      render(<Slider label="밝기" defaultValue={50} onChange={onChange} />);
      const input = slider('밝기');
      expect(screen.getByText('50')).toBeInTheDocument();

      setValue(input, 51); // → 한 번
      expect(onChange).toHaveBeenLastCalledWith(51);
      expect(typeof onChange.mock.calls[0]![0]).toBe('number');
      expect(input).toHaveValue('51');
      expect(screen.getByText('51')).toBeInTheDocument();

      setValue(input, 100); // End
      expect(onChange).toHaveBeenLastCalledWith(100);
      setValue(input, 0); // Home
      expect(onChange).toHaveBeenLastCalledWith(0);
      expect(input).toHaveValue('0');
      expect(onChange).toHaveBeenCalledTimes(3);
    });

    it('소수 step도 숫자로 받는다', () => {
      const onChange = vi.fn();
      render(
        <Slider label="배율" min={0} max={1} step={0.1} defaultValue={0.5} onChange={onChange} />,
      );
      setValue(slider('배율'), 0.6);
      expect(onChange).toHaveBeenLastCalledWith(0.6);
    });

    it('제어: value가 바뀌어야 값이 바뀐다', () => {
      const onChange = vi.fn();
      const { rerender } = render(<Slider label="밝기" value={20} onChange={onChange} />);
      const input = slider('밝기');
      setValue(input, 30);
      expect(onChange).toHaveBeenCalledWith(30);
      expect(input).toHaveValue('20');
      expect(screen.getByText('20')).toBeInTheDocument();

      rerender(<Slider label="밝기" value={30} onChange={onChange} />);
      expect(input).toHaveValue('30');
      expect(screen.getByText('30')).toBeInTheDocument();
    });

    it('제어: 부모 상태와 함께 움직인다', () => {
      function Controlled() {
        const [value, setValue] = useState(10);
        return <Slider label="밝기" value={value} onChange={setValue} />;
      }
      render(<Controlled />);
      setValue(slider('밝기'), 11);
      expect(slider('밝기')).toHaveValue('11');
    });

    it('Tab 키로 들어온다', async () => {
      const user = userEvent.setup();
      render(<Slider label="밝기" />);
      await user.tab();
      expect(slider('밝기')).toHaveFocus();
    });
  });

  describe('현재 값 표시', () => {
    it('formatValue가 화면의 값과 aria-valuetext에 반영되고, 값이 바뀌면 함께 바뀐다', () => {
      render(<Slider label="수준" defaultValue={89} formatValue={(v) => `${v}%`} />);
      const input = slider('수준');
      expect(screen.getByText('89%')).toBeInTheDocument();
      expect(input).toHaveAttribute('aria-valuetext', '89%');

      setValue(input, 90);
      expect(screen.getByText('90%')).toBeInTheDocument();
      expect(input).toHaveAttribute('aria-valuetext', '90%');
    });

    it('formatValue가 없으면 숫자를 보여 주고 aria-valuetext는 붙이지 않는다', () => {
      render(<Slider label="수준" defaultValue={89} />);
      expect(screen.getByText('89')).toBeInTheDocument();
      expect(slider('수준')).not.toHaveAttribute('aria-valuetext');
    });

    it('화면의 값은 tabular-nums이고 스크린 리더에는 한 번만 읽힌다(aria-hidden)', () => {
      render(<Slider label="수준" defaultValue={89} />);
      const shown = screen.getByText('89');
      expect(shown).toHaveClass('mg:tabular-nums', 'mg:text-body', 'mg:font-semibold');
      expect(shown).toHaveAttribute('aria-hidden', 'true');
    });

    it('showValue={false}면 값이 보이지 않지만 aria-valuetext는 남는다', () => {
      render(
        <Slider label="수준" defaultValue={89} formatValue={(v) => `${v}%`} showValue={false} />,
      );
      expect(screen.queryByText('89%')).not.toBeInTheDocument();
      expect(slider('수준')).toHaveAttribute('aria-valuetext', '89%');
    });
  });

  describe('도움말과 비활성', () => {
    it('도움말이 aria-describedby로 연결된다', () => {
      render(<Slider label="수준" description="30%에서 130%까지 고를 수 있어요." />);
      expect(slider('수준')).toHaveAccessibleDescription('30%에서 130%까지 고를 수 있어요.');
      expect(screen.getByText('30%에서 130%까지 고를 수 있어요.')).toHaveClass(
        'mg:text-caption',
        'mg:text-sub',
      );
    });

    it('쓰는 쪽이 준 aria-describedby를 지우지 않고, 도움말이 없으면 속성도 없다', () => {
      render(
        <>
          <p id="extra">추가 설명</p>
          <Slider label="가" aria-describedby="extra" description="도움말" />
          <Slider label="나" />
        </>,
      );
      expect(slider('가')).toHaveAccessibleDescription('추가 설명 도움말');
      expect(slider('나')).not.toHaveAttribute('aria-describedby');
    });

    it('disabled면 Tab으로 갈 수 없고 라벨·값이 sub 색이 된다', async () => {
      const user = userEvent.setup();
      render(
        <>
          <Slider label="밝기" defaultValue={40} disabled />
          <button type="button">다음</button>
        </>,
      );
      expect(slider('밝기')).toBeDisabled();
      await user.tab();
      expect(screen.getByRole('button')).toHaveFocus();
      expect(screen.getByText('밝기')).toHaveClass('mg:text-sub');
      expect(screen.getByText('40')).toHaveClass('mg:text-sub');
    });
  });

  describe('모양', () => {
    it('누르는 영역 44px, 채움 비율을 내부 변수로 넘긴다', () => {
      render(<Slider label="수준" min={30} max={130} defaultValue={55} />);
      const input = slider('수준');
      expect(input).toHaveClass('mg:h-11', 'mg:w-full', 'mg:appearance-none');
      expect(input.style.getPropertyValue('--mg-slider-ratio')).toBe('0.25');
      setValue(input, 130);
      expect(input.style.getPropertyValue('--mg-slider-ratio')).toBe('1');
    });

    it('범위를 벗어난 값은 채움을 끝에 붙이고, 쓰는 쪽 style을 지우지 않는다', () => {
      render(<Slider label="수준" value={150} onChange={() => {}} style={{ opacity: 0.5 }} />);
      const input = slider('수준');
      expect(input.style.getPropertyValue('--mg-slider-ratio')).toBe('1');
      expect(input.style.opacity).toBe('0.5');
    });

    it('손잡이 포커스 표시 클래스를 가진다(Chrome·Safari, Firefox 둘 다)', () => {
      render(<Slider label="수준" />);
      expect(slider('수준')).toHaveClass(
        'mg:focus-visible:outline-none',
        'mg:[&:focus-visible::-webkit-slider-thumb]:[outline:2px_solid_var(--mg-color-primary)]',
        'mg:[&:focus-visible::-moz-range-thumb]:[outline:2px_solid_var(--mg-color-primary)]',
      );
    });

    it('className은 바깥 상자에, inputClassName·ref·나머지 속성은 입력 요소에 붙는다', () => {
      const ref = createRef<HTMLInputElement>();
      const { container } = render(
        <Slider ref={ref} label="수준" className="outer" inputClassName="inner" name="level" />,
      );
      const input = slider('수준');
      expect(container.firstChild).toHaveClass('outer');
      expect(input).toHaveClass('inner');
      expect(input).toHaveAttribute('name', 'level');
      expect(ref.current).toBe(input);
    });
  });

  it('axe 위반이 없다 (모든 상태)', async () => {
    const { container } = render(
      <div>
        <Slider label="기본" defaultValue={50} />
        <Slider label="값 표시" defaultValue={89} formatValue={(v) => `${v}%`} />
        <Slider label="값 숨김" defaultValue={89} formatValue={(v) => `${v}%`} showValue={false} />
        <Slider label="도움말" description="도움말 문구" />
        <Slider label="비활성" defaultValue={40} disabled />
        <Slider label="숨긴 라벨" hideLabel />
      </div>,
    );
    await expectNoAxeViolations(container);
  });
});
