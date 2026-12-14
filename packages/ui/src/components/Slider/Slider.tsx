'use client';

import {
  forwardRef,
  useId,
  useState,
  type ChangeEvent,
  type ComponentPropsWithoutRef,
  type CSSProperties,
  type ReactNode,
} from 'react';
import { cx } from '../../utils/cx.js';

export interface SliderProps extends Omit<
  ComponentPropsWithoutRef<'input'>,
  'children' | 'type' | 'value' | 'defaultValue' | 'onChange' | 'min' | 'max' | 'step'
> {
  /** 라벨. 필수다. 눈에 안 보이게 하려면 `hideLabel`을 쓴다. */
  label: ReactNode;
  /** 라벨을 화면에서 숨긴다(스크린 리더는 읽는다). */
  hideLabel?: boolean;
  /** 값. 주면 쓰는 쪽이 값을 관리한다(`onChange`에서 바꿔 줘야 한다). */
  value?: number;
  /** 처음 값. 값은 부품이 관리한다. `value`도 없으면 `min`에서 시작한다. */
  defaultValue?: number;
  /** 값이 바뀔 때. 숫자를 받는다. */
  onChange?: (value: number) => void;
  /** 최솟값. 기본 0 */
  min?: number;
  /** 최댓값. 기본 100 */
  max?: number;
  /** 한 번에 움직이는 크기. 기본 1 */
  step?: number;
  /** 값을 글자로 바꾼다(예: `(v) => `${v}%``). 화면의 현재 값과 `aria-valuetext`에 쓰인다. */
  formatValue?: (value: number) => string;
  /** 현재 값을 라벨 오른쪽에 보여 준다. 기본 `true`. 숨겨도 `aria-valuetext`는 남는다. */
  showValue?: boolean;
  /** 도움말. 슬라이더 아래에 보이고 `aria-describedby`로 연결된다. */
  description?: ReactNode;
  /** 바깥 상자(라벨·슬라이더·도움말을 감싼 div)의 클래스 */
  className?: string;
  /** 슬라이더(`<input type="range">`)의 클래스 */
  inputClassName?: string;
}

// 명세 5-2장 Slider
const headerStyle = 'mg:flex mg:items-baseline mg:justify-between mg:gap-3';
const labelTextStyle = 'mg:text-body mg:font-semibold';
const valueStyle = 'mg:ml-auto mg:text-body mg:font-semibold mg:tabular-nums';

/*
 * 막대와 손잡이는 브라우저마다 가상 요소 이름이 다르다(Chrome·Safari: -webkit-, Firefox: -moz-).
 * 같은 값을 두 번 쓰지 않도록 색은 입력 요소의 내부 변수(--mg-slider-*)에 두고 가상 요소가 읽는다.
 *
 * 채워진 쪽: Firefox에만 있는 ::-moz-range-progress를 쓰지 않고, 세 브라우저 모두 막대 바탕을
 * "왼쪽부터 채움 위치까지 primary, 그 뒤는 line-field"인 그라데이션으로 칠한다(같은 방법 → 같은 모양).
 * 채움 위치는 손잡이 가운데에 맞춘다: 손잡이는 막대 양 끝에서 반지름(0.625rem)만큼 안쪽까지만 움직인다.
 * --mg-slider-ratio(0~1)는 컴포넌트가 값으로 계산해 style에 넣는다.
 */
const inputStyle = cx(
  'mg:box-border mg:block mg:w-full mg:h-11 mg:min-h-11 mg:m-0 mg:p-0',
  'mg:appearance-none mg:bg-transparent mg:cursor-pointer',
  'mg:[--mg-slider-fill:var(--mg-color-primary)] mg:[--mg-slider-rest:var(--mg-color-line-field)]',
  'mg:disabled:[--mg-slider-fill:var(--mg-color-line-strong)] mg:disabled:[--mg-slider-rest:var(--mg-color-line-strong)]',
  'mg:[--mg-slider-track:linear-gradient(to_right,var(--mg-slider-fill)_calc(0.625rem+(100%-1.25rem)*var(--mg-slider-ratio,0)),var(--mg-slider-rest)_0)]',
  'mg:disabled:cursor-default',
  // 포커스 표시는 손잡이에 그린다(아래). 입력 요소 전체의 외곽선은 끈다.
  'mg:focus-visible:outline-none',
);

// 막대: 높이 4px, 끝이 둥긂
const trackStyle = cx(
  'mg:[&::-webkit-slider-runnable-track]:box-border mg:[&::-webkit-slider-runnable-track]:h-1',
  'mg:[&::-webkit-slider-runnable-track]:rounded-full mg:[&::-webkit-slider-runnable-track]:border-0',
  'mg:[&::-webkit-slider-runnable-track]:[background:var(--mg-slider-track)]',
  'mg:[&::-moz-range-track]:box-border mg:[&::-moz-range-track]:h-1',
  'mg:[&::-moz-range-track]:rounded-full mg:[&::-moz-range-track]:border-0',
  'mg:[&::-moz-range-track]:[background:var(--mg-slider-track)]',
);

// 손잡이: 지름 20px 원(테두리 포함), 바탕 primary, 테두리 2px bg.
// WebKit 계열은 손잡이가 막대 위쪽에 붙으므로 (4px - 20px) / 2 = -8px 만큼 올려 가운데에 맞춘다.
const thumbStyle = cx(
  'mg:[&::-webkit-slider-thumb]:appearance-none mg:[&::-webkit-slider-thumb]:box-border',
  'mg:[&::-webkit-slider-thumb]:size-5 mg:[&::-webkit-slider-thumb]:-mt-2',
  'mg:[&::-webkit-slider-thumb]:rounded-full',
  'mg:[&::-webkit-slider-thumb]:[border:2px_solid_var(--mg-color-bg)]',
  'mg:[&::-webkit-slider-thumb]:[background:var(--mg-slider-fill)]',
  'mg:[&::-moz-range-thumb]:box-border mg:[&::-moz-range-thumb]:size-5',
  'mg:[&::-moz-range-thumb]:rounded-full',
  'mg:[&::-moz-range-thumb]:[border:2px_solid_var(--mg-color-bg)]',
  'mg:[&::-moz-range-thumb]:[background:var(--mg-slider-fill)]',
);

// 포커스 표시(명세 5장 공통): 키보드로 왔을 때 손잡이에 2px primary 외곽선, 2px 띄움.
const thumbFocusStyle = cx(
  'mg:[&:focus-visible::-webkit-slider-thumb]:[outline:2px_solid_var(--mg-color-primary)]',
  'mg:[&:focus-visible::-webkit-slider-thumb]:[outline-offset:2px]',
  'mg:[&:focus-visible::-moz-range-thumb]:[outline:2px_solid_var(--mg-color-primary)]',
  'mg:[&:focus-visible::-moz-range-thumb]:[outline-offset:2px]',
);

const descriptionStyle = 'mg:m-0 mg:text-caption mg:text-sub';

/**
 * 범위에서 값 하나를 고르는 슬라이더. 실제 `<input type="range">`라서
 * 키보드(←/→/↑/↓, Home/End, PageUp/PageDown)는 브라우저 기본 동작 그대로다.
 * 라벨(왼쪽)·현재 값(오른쪽) → 슬라이더 → 도움말.
 * `className`은 바깥 상자에, 나머지 속성(`name` 등)은 `<input>`에 붙는다.
 */
export const Slider = forwardRef<HTMLInputElement, SliderProps>(function Slider(
  {
    label,
    hideLabel = false,
    value: valueProp,
    defaultValue,
    onChange,
    min = 0,
    max = 100,
    step = 1,
    disabled = false,
    formatValue,
    showValue = true,
    description,
    id,
    className,
    inputClassName,
    style,
    'aria-describedby': describedByProp,
    ...rest
  },
  ref,
) {
  const autoId = useId();
  const inputId = id ?? `mg-slider-${autoId}`;
  const descriptionId = `${inputId}-description`;
  const hasDescription = description != null && description !== false;

  const [inner, setInner] = useState(defaultValue ?? min);
  const controlled = valueProp !== undefined;
  const value = controlled ? valueProp : inner;

  const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
    const next = Number(event.target.value);
    if (Number.isNaN(next)) return;
    if (!controlled) setInner(next);
    onChange?.(next);
  };

  // 채움 비율(0~1). 범위를 벗어난 값은 브라우저처럼 끝에 붙인다.
  const ratio = max > min ? Math.min(1, Math.max(0, (value - min) / (max - min))) : 0;
  const valueText = formatValue ? formatValue(value) : String(value);
  const describedBy =
    [describedByProp, hasDescription && descriptionId].filter(Boolean).join(' ') || undefined;
  const tone = disabled ? 'mg:text-sub' : 'mg:text-ink';

  return (
    <div className={cx('mg:flex mg:flex-col', className)}>
      {/* 라벨도 값도 안 보이면 줄을 만들지 않는다(라벨은 아래에서 따로 숨겨 그린다). */}
      {(!hideLabel || showValue) && (
        <div className={headerStyle}>
          {!hideLabel && (
            <label htmlFor={inputId} className={cx(labelTextStyle, tone)}>
              {label}
            </label>
          )}
          {/* 같은 값을 슬라이더가 이미 알려 주므로(aria-valuenow·aria-valuetext) 두 번 읽히지 않게 숨긴다. */}
          {showValue && (
            <span aria-hidden="true" className={cx(valueStyle, tone)}>
              {valueText}
            </span>
          )}
        </div>
      )}
      {hideLabel && (
        <label htmlFor={inputId} className="mg:sr-only">
          {label}
        </label>
      )}
      <input
        {...rest}
        ref={ref}
        type="range"
        id={inputId}
        min={min}
        max={max}
        step={step}
        value={value}
        disabled={disabled}
        onChange={handleChange}
        aria-valuetext={formatValue ? valueText : rest['aria-valuetext']}
        aria-describedby={describedBy}
        style={{ ...style, '--mg-slider-ratio': ratio } as CSSProperties}
        className={cx(inputStyle, trackStyle, thumbStyle, thumbFocusStyle, inputClassName)}
      />
      {hasDescription && (
        <p id={descriptionId} className={descriptionStyle}>
          {description}
        </p>
      )}
    </div>
  );
});
