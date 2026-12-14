'use client';

import {
  forwardRef,
  useId,
  useState,
  type ComponentPropsWithoutRef,
  type KeyboardEvent,
  type ReactNode,
} from 'react';
import { cx, focusRing } from '../../utils/cx.js';

// WAI-ARIA 라디오 그룹 패턴. 명세 5-2장 SegmentedControl.
// https://www.w3.org/WAI/ARIA/apg/patterns/radio/

export interface SegmentedControlOption {
  /** 이 보기의 값. 묶음 안에서 겹치지 않아야 한다. */
  value: string;
  /** 보기에 보이는 글자 */
  label: ReactNode;
  /** 고를 수 없는 보기. `aria-disabled="true"`가 되고 방향키가 건너뛴다. */
  disabled?: boolean;
}

export interface SegmentedControlProps extends Omit<
  ComponentPropsWithoutRef<'div'>,
  'children' | 'defaultValue' | 'onChange'
> {
  /** 묶음의 이름. 필수다. 눈에 안 보이게 하려면 `hideLabel`을 쓴다. */
  label: ReactNode;
  /** 이름을 화면에서 숨긴다(스크린 리더는 읽는다). */
  hideLabel?: boolean;
  /** 보기 목록 */
  options: readonly SegmentedControlOption[];
  /** 고른 값. 주면 쓰는 쪽이 값을 관리한다(`onChange`에서 바꿔 줘야 한다). */
  value?: string;
  /** 처음 고른 값. 값은 부품이 관리한다. */
  defaultValue?: string;
  /** 다른 보기를 골랐을 때 (방향키·Space·클릭) */
  onChange?: (value: string) => void;
}

const labelStyle = 'mg:block mg:mb-1 mg:text-caption mg:text-sub';
const groupStyle = 'mg:flex mg:flex-wrap mg:gap-2';

// 보기 하나: 높이·너비 44px 이상, 좌우 14px, radius-md, body 600.
// Preflight가 없으므로 버튼의 기본 모양(글꼴·테두리·여백)을 부품이 직접 정리한다.
const optionStyle = cx(
  'mg:box-border mg:inline-flex mg:items-center mg:justify-center',
  'mg:min-h-11 mg:min-w-11 mg:m-0 mg:px-3.5 mg:py-2',
  'mg:rounded-md mg:border',
  'mg:[font-family:inherit] mg:text-body mg:font-semibold mg:text-center',
  focusRing,
);
const checkedStyle = 'mg:cursor-pointer mg:bg-ink mg:text-bg mg:border-ink';
const uncheckedStyle =
  'mg:cursor-pointer mg:bg-bg mg:text-ink mg:border-line-strong mg:hover:bg-surface';
const disabledStyle = 'mg:cursor-default mg:bg-surface mg:text-sub mg:border-line';

/**
 * 여러 보기 중 하나를 골라 화면의 내용을 바꾸는 버튼 묶음(`role="radiogroup"`).
 * ←/→/↑/↓로 옮기면 바로 선택되고(끝에서 처음으로 돌아감), 고른 보기만 Tab 키로 들어온다.
 * `className`과 나머지 속성은 바깥 상자에 붙는다.
 */
export const SegmentedControl = forwardRef<HTMLDivElement, SegmentedControlProps>(
  function SegmentedControl(
    { label, hideLabel = false, options, value: valueProp, defaultValue, onChange, ...rest },
    ref,
  ) {
    const labelId = `mg-segmented-${useId()}-label`;
    const [inner, setInner] = useState(defaultValue);
    const controlled = valueProp !== undefined;
    const value = controlled ? valueProp : inner;

    const select = (next: string) => {
      if (next === value) return;
      if (!controlled) setInner(next);
      onChange?.(next);
    };

    // 로빙 tabindex: 고른 보기 하나만 Tab 키로 들어온다.
    // 고른 것이 없거나 고른 보기가 비활성이면 고를 수 있는 첫 보기가 대신한다.
    const checkedOption = options.find((o) => o.value === value && !o.disabled);
    const tabStop = (checkedOption ?? options.find((o) => !o.disabled))?.value;

    const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
      let direction: 1 | -1;
      switch (event.key) {
        case 'ArrowRight':
        case 'ArrowDown':
          direction = 1;
          break;
        case 'ArrowLeft':
        case 'ArrowUp':
          direction = -1;
          break;
        default:
          return;
      }
      const buttons = Array.from(
        event.currentTarget.querySelectorAll<HTMLButtonElement>('[role="radio"]'),
      );
      const current = buttons.indexOf(event.target as HTMLButtonElement);
      if (current === -1) return;
      event.preventDefault();

      // 비활성 보기는 건너뛴다. 끝에서 처음으로 돌아간다.
      for (let step = 1; step <= options.length; step += 1) {
        const index = (current + direction * step + options.length) % options.length;
        const option = options[index]!;
        if (option.disabled) continue;
        buttons[index]?.focus();
        select(option.value);
        return;
      }
    };

    return (
      <div {...rest} ref={ref}>
        <span id={labelId} className={hideLabel ? 'mg:sr-only' : labelStyle}>
          {label}
        </span>
        <div
          role="radiogroup"
          aria-labelledby={labelId}
          className={groupStyle}
          onKeyDown={handleKeyDown}
        >
          {options.map((option) => {
            const checked = option.value === value;
            const disabled = option.disabled === true;
            return (
              <button
                key={option.value}
                type="button"
                role="radio"
                aria-checked={checked}
                aria-disabled={disabled || undefined}
                tabIndex={option.value === tabStop ? 0 : -1}
                className={cx(
                  optionStyle,
                  disabled ? disabledStyle : checked ? checkedStyle : uncheckedStyle,
                )}
                onClick={() => {
                  if (!disabled) select(option.value);
                }}
              >
                {option.label}
              </button>
            );
          })}
        </div>
      </div>
    );
  },
);
