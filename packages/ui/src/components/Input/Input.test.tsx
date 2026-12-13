import { createRef } from 'react';
import { render, screen } from '@testing-library/react';
import { userEvent } from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { expectNoAxeViolations } from '../../test/axe.js';
import { Input } from './Input.js';

describe('Input', () => {
  it('라벨이 <label for>로 연결된다', () => {
    render(<Input label="이메일" />);
    const input = screen.getByLabelText('이메일');
    expect(input.tagName).toBe('INPUT');
    const label = screen.getByText('이메일');
    expect(label.tagName).toBe('LABEL');
    expect(label).toHaveAttribute('for', input.id);
  });

  it('라벨을 숨겨도 접근 가능한 이름은 남는다', () => {
    render(<Input label="검색어" hideLabel />);
    expect(screen.getByRole('textbox', { name: '검색어' })).toBeInTheDocument();
    expect(screen.getByText('검색어')).toHaveClass('mg:sr-only');
  });

  it('여러 개를 그려도 id가 겹치지 않고, id를 직접 줄 수 있다', () => {
    render(
      <>
        <Input label="이름" />
        <Input label="성" />
        <Input label="별명" id="nick" description="도움말" />
      </>,
    );
    const a = screen.getByLabelText('이름');
    const b = screen.getByLabelText('성');
    expect(a.id).not.toBe(b.id);
    const nick = screen.getByLabelText('별명');
    expect(nick.id).toBe('nick');
    expect(nick).toHaveAttribute('aria-describedby', 'nick-description');
  });

  it('도움말이 aria-describedby로 연결된다', () => {
    render(<Input label="비밀번호" description="8자 이상" />);
    const input = screen.getByLabelText('비밀번호');
    expect(input).toHaveAccessibleDescription('8자 이상');
    expect(input).not.toHaveAttribute('aria-invalid');
    expect(input).toHaveClass('mg:border-line-field');
  });

  it('오류: aria-invalid, 빨간 테두리, 도움말과 오류가 둘 다 설명으로 연결된다', () => {
    render(<Input label="비밀번호" description="8자 이상" error="너무 짧아요" />);
    const input = screen.getByLabelText('비밀번호');
    expect(input).toHaveAttribute('aria-invalid', 'true');
    expect(input).toBeInvalid();
    expect(input).toHaveAccessibleDescription('8자 이상 너무 짧아요');
    expect(input).toHaveClass('mg:border-danger');
    expect(input).not.toHaveClass('mg:border-line-field');
    expect(screen.getByText('너무 짧아요')).toHaveClass('mg:text-danger', 'mg:text-caption');
  });

  it('쓰는 쪽이 준 aria-describedby를 지우지 않는다', () => {
    render(
      <>
        <p id="extra">추가 설명</p>
        <Input label="금액" aria-describedby="extra" description="원 단위" />
      </>,
    );
    expect(screen.getByLabelText('금액')).toHaveAccessibleDescription('추가 설명 원 단위');
  });

  it('도움말·오류가 없으면 aria-describedby도 없다', () => {
    render(<Input label="이름" />);
    expect(screen.getByLabelText('이름')).not.toHaveAttribute('aria-describedby');
  });

  it('키보드: Tab으로 들어가 글자를 입력한다', async () => {
    const user = userEvent.setup();
    render(<Input label="이름" />);
    await user.tab();
    const input = screen.getByLabelText('이름');
    expect(input).toHaveFocus();
    await user.keyboard('홍길동');
    expect(input).toHaveValue('홍길동');
  });

  it('disabled면 Tab으로 갈 수 없고 입력되지 않는다', async () => {
    const user = userEvent.setup();
    render(
      <>
        <Input label="이름" disabled />
        <button type="button">다음</button>
      </>,
    );
    const input = screen.getByLabelText('이름');
    expect(input).toBeDisabled();
    await user.tab();
    expect(screen.getByRole('button')).toHaveFocus();
    await user.type(input, 'abc');
    expect(input).toHaveValue('');
  });

  it('44px 이상, 포커스 표시, placeholder 색 클래스를 가진다', () => {
    render(<Input label="이름" placeholder="예: 홍길동" />);
    expect(screen.getByLabelText('이름')).toHaveClass(
      'mg:min-h-11',
      'mg:placeholder:text-sub',
      'mg:focus-visible:outline-primary',
    );
  });

  it('className은 바깥 상자에, inputClassName·ref는 입력창에 붙는다', () => {
    const ref = createRef<HTMLInputElement>();
    const { container } = render(
      <Input ref={ref} label="이름" className="outer" inputClassName="inner" name="name" />,
    );
    const input = screen.getByLabelText('이름');
    expect(container.firstChild).toHaveClass('outer');
    expect(input).toHaveClass('inner');
    expect(input).toHaveAttribute('name', 'name');
    expect(ref.current).toBe(input);
  });

  it('axe 위반이 없다 (모든 상태)', async () => {
    const { container } = render(
      <div>
        <Input label="기본" />
        <Input label="도움말" description="도움말 문구" placeholder="입력" />
        <Input label="오류" description="도움말 문구" error="오류 문구" />
        <Input label="비활성" disabled />
        <Input label="숨긴 라벨" hideLabel />
      </div>,
    );
    await expectNoAxeViolations(container);
  });
});
