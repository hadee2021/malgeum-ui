import { useState } from 'react';
import { fireEvent, render, screen } from '@testing-library/react';
import { userEvent } from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { expectNoAxeViolations } from '../../test/axe.js';
import { Tab, TabList, TabPanel, Tabs, type TabsProps } from './Tabs.js';

function Example(props: Partial<TabsProps>) {
  const tabsProps = { defaultValue: 'summary', ...props } as TabsProps;
  return (
    <Tabs {...tabsProps}>
      <TabList aria-label="상품 정보">
        <Tab value="summary">요약</Tab>
        <Tab value="risk">위험</Tab>
        <Tab value="fee">수수료</Tab>
      </TabList>
      <TabPanel value="summary">요약 내용</TabPanel>
      <TabPanel value="risk">위험 내용</TabPanel>
      <TabPanel value="fee">수수료 내용</TabPanel>
    </Tabs>
  );
}

const tab = (name: string) => screen.getByRole('tab', { name });
const selectedTab = () => screen.getByRole('tab', { selected: true });
const visiblePanel = () => screen.getByRole('tabpanel');

describe('Tabs', () => {
  describe('역할과 속성', () => {
    it('tablist / tab / tabpanel 역할과 이름을 가진다', () => {
      render(<Example />);
      expect(screen.getByRole('tablist', { name: '상품 정보' })).toBeInTheDocument();
      expect(screen.getAllByRole('tab')).toHaveLength(3);
      // 숨겨진 패널은 접근성 트리에서 빠지고 선택된 패널 하나만 보인다
      expect(screen.getAllByRole('tabpanel')).toHaveLength(1);
      expect(visiblePanel()).toHaveAccessibleName('요약');
    });

    it('탭은 실제 button 요소(type="button")다', () => {
      render(<Example />);
      for (const t of screen.getAllByRole('tab')) {
        expect(t.tagName).toBe('BUTTON');
        expect(t).toHaveAttribute('type', 'button');
      }
    });

    it('aria-selected, aria-controls ↔ id, aria-labelledby가 짝을 이룬다', () => {
      render(<Example />);
      const panels = screen.getAllByRole('tabpanel', { hidden: true });
      screen.getAllByRole('tab').forEach((t, i) => {
        const panel = panels[i]!;
        expect(t).toHaveAttribute('aria-controls', panel.id);
        expect(panel).toHaveAttribute('aria-labelledby', t.id);
      });
      expect(tab('요약')).toHaveAttribute('aria-selected', 'true');
      expect(tab('위험')).toHaveAttribute('aria-selected', 'false');
    });

    it('선택된 탭만 tabindex=0 (로빙 tabindex), 패널은 tabindex=0', () => {
      render(<Example defaultValue="risk" />);
      expect(tab('요약')).toHaveAttribute('tabindex', '-1');
      expect(tab('위험')).toHaveAttribute('tabindex', '0');
      expect(tab('수수료')).toHaveAttribute('tabindex', '-1');
      expect(visiblePanel()).toHaveAttribute('tabindex', '0');
    });

    it('선택되지 않은 패널은 hidden', () => {
      render(<Example />);
      const panels = screen.getAllByRole('tabpanel', { hidden: true });
      expect(panels.map((p) => p.hidden)).toEqual([false, true, true]);
    });

    it('같은 화면에 두 묶음이 있어도 id가 겹치지 않는다', () => {
      render(
        <>
          <Example />
          <Example />
        </>,
      );
      const ids = screen.getAllByRole('tab').map((t) => t.id);
      expect(new Set(ids).size).toBe(6);
    });

    it('value의 공백은 id에서 _로 바뀐다(aria-controls는 공백으로 나뉘므로)', () => {
      render(
        <Tabs defaultValue="a b">
          <TabList aria-label="목록">
            <Tab value="a b">가</Tab>
          </TabList>
          <TabPanel value="a b">내용</TabPanel>
        </Tabs>,
      );
      expect(tab('가').getAttribute('aria-controls')).not.toMatch(/\s/);
      expect(visiblePanel()).toHaveAccessibleName('가');
    });
  });

  describe('키보드', () => {
    it('→ 로 다음 탭에 포커스가 가고 바로 선택된다(자동 활성화), 끝에서 처음으로 돈다', async () => {
      const user = userEvent.setup();
      render(<Example />);
      await user.tab();
      expect(tab('요약')).toHaveFocus();

      await user.keyboard('{ArrowRight}');
      expect(tab('위험')).toHaveFocus();
      expect(selectedTab()).toBe(tab('위험'));
      expect(visiblePanel()).toHaveTextContent('위험 내용');

      await user.keyboard('{ArrowRight}{ArrowRight}');
      expect(tab('요약')).toHaveFocus();
      expect(selectedTab()).toBe(tab('요약'));
    });

    it('← 로 이전 탭, 처음에서 끝으로 돈다', async () => {
      const user = userEvent.setup();
      render(<Example />);
      await user.tab();
      await user.keyboard('{ArrowLeft}');
      expect(tab('수수료')).toHaveFocus();
      expect(selectedTab()).toBe(tab('수수료'));
      await user.keyboard('{ArrowLeft}');
      expect(tab('위험')).toHaveFocus();
    });

    it('Home / End 로 처음·마지막 탭', async () => {
      const user = userEvent.setup();
      render(<Example defaultValue="risk" />);
      await user.tab();
      await user.keyboard('{End}');
      expect(tab('수수료')).toHaveFocus();
      expect(selectedTab()).toBe(tab('수수료'));
      await user.keyboard('{Home}');
      expect(tab('요약')).toHaveFocus();
      expect(selectedTab()).toBe(tab('요약'));
    });

    it('Tab 키는 탭 목록 → 열린 패널로, Shift+Tab은 선택된 탭으로 돌아온다', async () => {
      const user = userEvent.setup();
      render(
        <>
          <Example />
          <button type="button">다음 요소</button>
        </>,
      );
      await user.tab();
      await user.keyboard('{ArrowRight}');
      await user.tab();
      expect(visiblePanel()).toHaveFocus();
      expect(visiblePanel()).toHaveTextContent('위험 내용');
      await user.tab();
      expect(screen.getByRole('button', { name: '다음 요소' })).toHaveFocus();
      await user.tab({ shift: true });
      await user.tab({ shift: true });
      expect(tab('위험')).toHaveFocus();
    });

    it('다루지 않는 키(↓, 글자)는 막지 않는다', () => {
      render(<Example />);
      const down = fireEvent.keyDown(tab('요약'), { key: 'ArrowDown' });
      const letter = fireEvent.keyDown(tab('요약'), { key: 'a' });
      expect(down).toBe(true); // preventDefault 되지 않음
      expect(letter).toBe(true);
      expect(selectedTab()).toBe(tab('요약'));
    });

    it('Enter·Space로 눌러도 선택된다', async () => {
      const user = userEvent.setup();
      render(<Example />);
      tab('수수료').focus();
      await user.keyboard('{Enter}');
      expect(selectedTab()).toBe(tab('수수료'));
      tab('위험').focus();
      await user.keyboard(' ');
      expect(selectedTab()).toBe(tab('위험'));
    });
  });

  describe('마우스와 제어 모드', () => {
    it('클릭하면 선택되고 onValueChange가 불린다', async () => {
      const user = userEvent.setup();
      const onValueChange = vi.fn();
      render(<Example onValueChange={onValueChange} />);
      await user.click(tab('수수료'));
      expect(selectedTab()).toBe(tab('수수료'));
      expect(onValueChange).toHaveBeenCalledWith('fee');
      // 이미 선택된 탭을 다시 눌러도 다시 부르지 않는다
      await user.click(tab('수수료'));
      expect(onValueChange).toHaveBeenCalledTimes(1);
    });

    it('제어 모드: value가 바뀌어야 선택이 바뀐다', async () => {
      const user = userEvent.setup();
      const onValueChange = vi.fn();
      const { rerender } = render(
        <Example defaultValue={undefined} value="summary" onValueChange={onValueChange} />,
      );
      await user.click(tab('위험'));
      expect(onValueChange).toHaveBeenCalledWith('risk');
      expect(selectedTab()).toBe(tab('요약'));

      rerender(<Example defaultValue={undefined} value="risk" onValueChange={onValueChange} />);
      expect(selectedTab()).toBe(tab('위험'));
    });

    it('제어 모드: 부모 상태와 함께 키보드로 움직인다', async () => {
      function Controlled() {
        const [value, setValue] = useState('summary');
        return <Example defaultValue={undefined} value={value} onValueChange={setValue} />;
      }
      const user = userEvent.setup();
      render(<Controlled />);
      await user.tab();
      await user.keyboard('{End}');
      expect(selectedTab()).toBe(tab('수수료'));
      expect(tab('수수료')).toHaveFocus();
    });
  });

  describe('모양', () => {
    it('선택: ink 700 + primary 아래 줄, 선택 안 됨: sub + 투명 아래 줄 + hover ink', () => {
      render(<Example />);
      expect(tab('요약')).toHaveClass('mg:text-ink', 'mg:font-bold', 'mg:border-primary');
      expect(tab('위험')).toHaveClass('mg:text-sub', 'mg:border-transparent', 'mg:hover:text-ink');
      expect(tab('위험')).toHaveClass('mg:min-h-11', 'mg:min-w-11', 'mg:border-b-3');
      expect(screen.getByRole('tablist')).toHaveClass('mg:gap-6', 'mg:border-b', 'mg:border-line');
    });

    it('굵은 글자 폭 확보: 글자 span의 data-text가 탭 글자와 같고, 글자는 DOM에 한 번만 있다', () => {
      render(
        <Tabs defaultValue="a">
          <TabList aria-label="목록">
            <Tab value="a">요약</Tab>
            <Tab value="b">
              위험 <strong>3</strong>건
            </Tab>
          </TabList>
          <TabPanel value="a">가</TabPanel>
          <TabPanel value="b">나</TabPanel>
        </Tabs>,
      );
      const label = (name: string) => tab(name).querySelector('[data-text]')!;
      expect(label('요약')).toHaveAttribute('data-text', '요약');
      expect(label('위험 3건')).toHaveAttribute('data-text', '위험 3건');
      // 가상 요소 설정: 내용은 data-text, 대체 텍스트는 빈 문자열, 보이지 않고 높이 0, 굵게
      expect(label('요약')).toHaveClass(
        "mg:after:content-[attr(data-text)_/_'']",
        'mg:after:invisible',
        'mg:after:h-0',
        'mg:after:font-bold',
      );
      // 접근 가능한 이름과 글자가 두 번 들어가지 않는다 (실제 브라우저 확인은 별도)
      expect(tab('요약').textContent).toBe('요약');
      expect(screen.getAllByText('요약')).toHaveLength(1);
    });
  });

  it('<Tabs> 밖에서 쓰면 알기 쉬운 오류를 낸다', () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    expect(() => render(<Tab value="a">가</Tab>)).toThrow('<Tab>는 <Tabs> 안에서 써야 합니다.');
    vi.restoreAllMocks();
  });

  it('axe 위반이 없다', async () => {
    const { container } = render(<Example />);
    await expectNoAxeViolations(container);
  });
});
