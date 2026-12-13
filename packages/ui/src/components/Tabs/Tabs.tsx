'use client';

import {
  createContext,
  forwardRef,
  isValidElement,
  useContext,
  useId,
  useState,
  type ComponentPropsWithoutRef,
  type KeyboardEvent,
  type ReactNode,
} from 'react';
import { cx, focusRing } from '../../utils/cx.js';

// WAI-ARIA Tabs 패턴(가로, 자동 활성화). 명세 5장 Tabs.
// https://www.w3.org/WAI/ARIA/apg/patterns/tabs/

interface TabsContextValue {
  baseId: string;
  value: string;
  select: (value: string) => void;
}

const TabsContext = createContext<TabsContextValue | null>(null);

function useTabsContext(part: string): TabsContextValue {
  const ctx = useContext(TabsContext);
  if (!ctx) throw new Error(`<${part}>는 <Tabs> 안에서 써야 합니다.`);
  return ctx;
}

/** value를 id에 넣을 수 있게 바꾼다(공백은 id 목록 구분자라 쓸 수 없다). */
function idPart(value: string): string {
  return value.replace(/\s+/g, '_');
}

const tabId = (baseId: string, value: string) => `${baseId}-tab-${idPart(value)}`;
const panelId = (baseId: string, value: string) => `${baseId}-panel-${idPart(value)}`;

type TabsBaseProps = Omit<ComponentPropsWithoutRef<'div'>, 'defaultValue' | 'onChange'> & {
  /** 선택이 바뀔 때 (방향키·Home/End·클릭) */
  onValueChange?: (value: string) => void;
};

/** 처음 선택할 탭을 정하고 선택은 부품이 관리한다. */
export type TabsUncontrolledProps = TabsBaseProps & { defaultValue: string; value?: undefined };
/** 선택을 쓰는 쪽이 관리한다. `onValueChange`에서 `value`를 바꿔 줘야 한다. */
export type TabsControlledProps = TabsBaseProps & { value: string; defaultValue?: undefined };

export type TabsProps = TabsUncontrolledProps | TabsControlledProps;

/**
 * 탭 묶음. `<TabList>` 안의 `<Tab value>`와 `<TabPanel value>`가 value로 짝을 이룬다.
 *
 * ```tsx
 * <Tabs defaultValue="summary">
 *   <TabList aria-label="상품 정보">
 *     <Tab value="summary">요약</Tab>
 *     <Tab value="risk">위험</Tab>
 *   </TabList>
 *   <TabPanel value="summary">…</TabPanel>
 *   <TabPanel value="risk">…</TabPanel>
 * </Tabs>
 * ```
 */
export const Tabs = forwardRef<HTMLDivElement, TabsProps>(function Tabs(
  { value: valueProp, defaultValue, onValueChange, ...rest },
  ref,
) {
  const baseId = `mg-tabs-${useId()}`;
  const [inner, setInner] = useState(defaultValue);
  const controlled = valueProp !== undefined;
  const value = (controlled ? valueProp : inner) ?? '';

  const select = (next: string) => {
    if (next === value) return;
    if (!controlled) setInner(next);
    onValueChange?.(next);
  };

  return (
    <TabsContext.Provider value={{ baseId, value, select }}>
      <div {...rest} ref={ref} />
    </TabsContext.Provider>
  );
});

export type TabListProps = ComponentPropsWithoutRef<'div'>;

const tabListStyle = 'mg:flex mg:gap-6 mg:border-b mg:border-line';

/** 탭 목록(`role="tablist"`). `aria-label` 또는 `aria-labelledby`로 이름을 붙이길 권한다. */
export const TabList = forwardRef<HTMLDivElement, TabListProps>(function TabList(
  { className, onKeyDown, ...rest },
  ref,
) {
  const { select } = useTabsContext('TabList');

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    onKeyDown?.(event);
    if (event.defaultPrevented) return;

    const list = event.currentTarget;
    // 이 목록에 속한 탭만 (탭 안에 탭이 들어간 경우를 위해 가장 가까운 tablist를 비교)
    const tabs = Array.from(list.querySelectorAll<HTMLElement>('[role="tab"]')).filter(
      (tab) => tab.closest('[role="tablist"]') === list,
    );
    const current = tabs.indexOf(event.target as HTMLElement);
    if (current === -1) return;

    let next: number;
    switch (event.key) {
      case 'ArrowRight':
        next = (current + 1) % tabs.length;
        break;
      case 'ArrowLeft':
        next = (current - 1 + tabs.length) % tabs.length;
        break;
      case 'Home':
        next = 0;
        break;
      case 'End':
        next = tabs.length - 1;
        break;
      default:
        return;
    }
    event.preventDefault();
    const target = tabs[next]!;
    target.focus();
    // 자동 활성화: 포커스를 옮기면 바로 선택한다.
    const nextValue = target.dataset.value;
    if (nextValue !== undefined) select(nextValue);
  };

  return (
    <div
      {...rest}
      ref={ref}
      role="tablist"
      className={cx(tabListStyle, className)}
      onKeyDown={handleKeyDown}
    />
  );
});

export interface TabProps extends Omit<ComponentPropsWithoutRef<'button'>, 'value'> {
  /** 짝이 되는 `<TabPanel>`의 value와 같아야 한다. */
  value: string;
}

// 탭 높이·너비 44px 이상, 좌우 2px, 아래 3px 표시줄(목록의 1px 선 위에 겹친다).
const tabStyle = cx(
  'mg:box-border mg:min-h-11 mg:min-w-11 mg:m-0 mg:-mb-px mg:px-0.5 mg:py-2',
  'mg:bg-transparent mg:border-0 mg:border-b-3 mg:cursor-pointer',
  'mg:[font-family:inherit] mg:text-body',
  focusRing,
);
const selectedStyle = 'mg:text-ink mg:font-bold mg:border-primary';
const unselectedStyle = 'mg:text-sub mg:font-regular mg:border-transparent mg:hover:text-ink';

/*
 * 굵은 글자 폭 미리 확보 (명세 6-2): 선택되면 글자가 굵어져 폭이 늘고 옆 탭이 밀린다.
 * 그래서 글자를 감싼 span의 ::after에 같은 글자를 굵게, 높이 0·보이지 않게 넣어
 * 탭 폭을 처음부터 굵은 글자 폭으로 잡는다.
 * 스크린 리더가 두 번 읽지 않도록: visibility:hidden(접근성 트리에서 빠짐) +
 * 생성 내용의 대체 텍스트를 빈 문자열로("/ ''"). DOM 글자는 한 번만 있다.
 */
const labelStyle = cx(
  'mg:inline-flex mg:flex-col mg:items-center',
  "mg:after:content-[attr(data-text)_/_'']",
  'mg:after:h-0 mg:after:overflow-hidden mg:after:invisible mg:after:select-none',
  'mg:after:pointer-events-none mg:after:font-bold',
);

/** 탭 글자를 문자열로 모은다(굵은 폭 확보용). 요소 안의 글자도 따라 들어간다. */
function textOf(node: ReactNode): string {
  if (typeof node === 'string' || typeof node === 'number') return String(node);
  if (Array.isArray(node)) return node.map(textOf).join('');
  if (isValidElement<{ children?: ReactNode }>(node)) return textOf(node.props.children);
  return '';
}

/** 탭 하나(`<button role="tab">`). 선택된 탭만 Tab 키로 들어올 수 있다(로빙 tabindex). */
export const Tab = forwardRef<HTMLButtonElement, TabProps>(function Tab(
  { value, className, onClick, children, ...rest },
  ref,
) {
  const { baseId, value: selectedValue, select } = useTabsContext('Tab');
  const selected = value === selectedValue;

  return (
    <button
      {...rest}
      ref={ref}
      type="button"
      role="tab"
      id={tabId(baseId, value)}
      aria-selected={selected}
      aria-controls={panelId(baseId, value)}
      tabIndex={selected ? 0 : -1}
      data-value={value}
      className={cx(tabStyle, selected ? selectedStyle : unselectedStyle, className)}
      onClick={(event) => {
        onClick?.(event);
        if (!event.defaultPrevented) select(value);
      }}
    >
      <span className={labelStyle} data-text={textOf(children)}>
        {children}
      </span>
    </button>
  );
});

export interface TabPanelProps extends ComponentPropsWithoutRef<'div'> {
  /** 짝이 되는 `<Tab>`의 value */
  value: string;
}

/** 탭 패널(`role="tabpanel"`). 선택되지 않은 패널은 `hidden`. Tab 키로 들어올 수 있다. */
export const TabPanel = forwardRef<HTMLDivElement, TabPanelProps>(function TabPanel(
  { value, className, ...rest },
  ref,
) {
  const { baseId, value: selectedValue } = useTabsContext('TabPanel');
  const selected = value === selectedValue;

  return (
    <div
      tabIndex={0}
      {...rest}
      ref={ref}
      role="tabpanel"
      id={panelId(baseId, value)}
      aria-labelledby={tabId(baseId, value)}
      hidden={!selected}
      className={cx(focusRing, className)}
    />
  );
});
