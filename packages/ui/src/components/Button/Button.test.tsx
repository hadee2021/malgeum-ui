import { createRef, type MouseEvent } from 'react';
import { render, screen } from '@testing-library/react';
import { userEvent } from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { expectNoAxeViolations } from '../../test/axe.js';
import { Button } from './Button.js';

describe('Button', () => {
  describe('<button>으로 그릴 때', () => {
    it('실제 button 요소이고 type 기본값은 "button"이다', () => {
      render(<Button>저장</Button>);
      const button = screen.getByRole('button', { name: '저장' });
      expect(button.tagName).toBe('BUTTON');
      expect(button).toHaveAttribute('type', 'button');
    });

    it('type="submit"을 줄 수 있다', () => {
      render(<Button type="submit">보내기</Button>);
      expect(screen.getByRole('button')).toHaveAttribute('type', 'submit');
    });

    it('Tab으로 포커스가 가고 Enter·Space로 누를 수 있다', async () => {
      const user = userEvent.setup();
      const onClick = vi.fn();
      render(<Button onClick={onClick}>저장</Button>);

      await user.tab();
      expect(screen.getByRole('button')).toHaveFocus();
      await user.keyboard('{Enter}');
      await user.keyboard(' ');
      expect(onClick).toHaveBeenCalledTimes(2);
    });

    it('disabled면 누를 수 없고 탭 순서에서 빠진다', async () => {
      const user = userEvent.setup();
      const onClick = vi.fn();
      render(
        <Button disabled onClick={onClick}>
          저장
        </Button>,
      );
      const button = screen.getByRole('button');
      expect(button).toBeDisabled();

      await user.click(button);
      await user.tab();
      expect(onClick).not.toHaveBeenCalled();
      expect(button).not.toHaveFocus();
    });

    it('모양: 종류별 클래스, 비활성은 종류와 상관없이 비활성 모양', () => {
      render(
        <>
          <Button>기본</Button>
          <Button variant="secondary">보조</Button>
          <Button variant="secondary" disabled>
            비활성
          </Button>
        </>,
      );
      expect(screen.getByText('기본')).toHaveClass('mg:bg-primary', 'mg:text-bg');
      expect(screen.getByText('보조')).toHaveClass('mg:bg-bg', 'mg:border-line-strong');
      const disabled = screen.getByText('비활성');
      expect(disabled).toHaveClass('mg:bg-surface', 'mg:text-sub', 'mg:border-line');
      expect(disabled).not.toHaveClass('mg:hover:bg-surface');
    });

    it('44px 이상(min-h-11, min-w-11)과 포커스 표시 클래스를 가진다', () => {
      render(<Button>저장</Button>);
      expect(screen.getByRole('button')).toHaveClass(
        'mg:min-h-11',
        'mg:min-w-11',
        'mg:focus-visible:outline-2',
        'mg:focus-visible:outline-primary',
      );
    });

    it('className을 덧붙이고 ref를 넘긴다', () => {
      const ref = createRef<HTMLButtonElement | HTMLAnchorElement>();
      render(
        <Button ref={ref} className="extra">
          저장
        </Button>,
      );
      expect(screen.getByRole('button')).toHaveClass('extra', 'mg:bg-primary');
      expect(ref.current).toBe(screen.getByRole('button'));
    });
  });

  describe('href가 있어 <a>로 그릴 때', () => {
    it('실제 a 요소이고 링크 역할을 가진다', () => {
      render(<Button href="/guide">안내 보기</Button>);
      const link = screen.getByRole('link', { name: '안내 보기' });
      expect(link.tagName).toBe('A');
      expect(link).toHaveAttribute('href', '/guide');
      expect(link).not.toHaveAttribute('type');
    });

    it('Tab으로 포커스가 가고 Enter로 실행된다', async () => {
      const user = userEvent.setup();
      const onClick = vi.fn((e: MouseEvent) => e.preventDefault());
      render(
        <Button href="/guide" onClick={onClick}>
          안내 보기
        </Button>,
      );
      await user.tab();
      expect(screen.getByRole('link')).toHaveFocus();
      await user.keyboard('{Enter}');
      expect(onClick).toHaveBeenCalledTimes(1);
    });

    it('disabled면 aria-disabled="true", href 없음, 누르거나 Tab으로 갈 수 없다', async () => {
      const user = userEvent.setup();
      const onClick = vi.fn();
      render(
        <Button href="/guide" disabled onClick={onClick}>
          안내 보기
        </Button>,
      );
      const link = screen.getByRole('link', { name: '안내 보기' });
      expect(link).toHaveAttribute('aria-disabled', 'true');
      expect(link).not.toHaveAttribute('href');
      expect(link).toHaveClass('mg:bg-surface', 'mg:text-sub');

      await user.click(link);
      await user.tab();
      expect(onClick).not.toHaveBeenCalled();
      expect(link).not.toHaveFocus();
    });
  });

  it('axe 위반이 없다 (모든 모양)', async () => {
    const { container } = render(
      <div>
        <Button>기본</Button>
        <Button variant="secondary">보조</Button>
        <Button disabled>비활성</Button>
        <Button href="/a">링크</Button>
        <Button href="/b" variant="secondary">
          보조 링크
        </Button>
        <Button href="/c" disabled>
          비활성 링크
        </Button>
      </div>,
    );
    await expectNoAxeViolations(container);
  });
});
