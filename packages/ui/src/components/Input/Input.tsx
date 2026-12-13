import { forwardRef, useId, type ComponentPropsWithoutRef, type ReactNode } from 'react';
import { cx, focusRing } from '../../utils/cx.js';

export interface InputProps extends Omit<ComponentPropsWithoutRef<'input'>, 'children'> {
  /** 라벨. 필수다. 눈에 안 보이게 하려면 `hideLabel`을 쓴다. */
  label: ReactNode;
  /** 라벨을 화면에서 숨긴다(스크린 리더는 읽는다). */
  hideLabel?: boolean;
  /** 도움말. 입력창 아래에 보이고 `aria-describedby`로 연결된다. */
  description?: ReactNode;
  /** 오류 문구. 있으면 `aria-invalid="true"`가 되고 도움말과 함께 `aria-describedby`로 연결된다. */
  error?: ReactNode;
  /** 바깥 상자(라벨·입력창·문구를 감싼 div)의 클래스 */
  className?: string;
  /** 입력창(`<input>`)의 클래스 */
  inputClassName?: string;
}

// 명세 5장 Input
const labelStyle = 'mg:block mg:mb-1 mg:text-body mg:font-semibold mg:text-ink';

const fieldStyle = cx(
  'mg:box-border mg:block mg:w-full mg:min-h-11 mg:m-0 mg:px-3 mg:py-2',
  'mg:rounded-md mg:border mg:bg-bg mg:text-text',
  'mg:[font-family:inherit] mg:text-body mg:placeholder:text-sub',
  'mg:disabled:bg-surface mg:disabled:text-sub mg:disabled:border-line mg:disabled:cursor-not-allowed',
  focusRing,
);

const messageStyle = 'mg:mt-1 mg:mb-0 mg:text-caption';

/**
 * 한 줄 입력창. 라벨(위) → 입력창 → 도움말·오류(아래).
 * `className`은 바깥 상자에, 나머지 속성(`name`, `value`, `placeholder` 등)은 `<input>`에 붙는다.
 */
export const Input = forwardRef<HTMLInputElement, InputProps>(function Input(
  {
    label,
    hideLabel = false,
    description,
    error,
    id,
    className,
    inputClassName,
    'aria-describedby': describedByProp,
    ...rest
  },
  ref,
) {
  const autoId = useId();
  const inputId = id ?? `mg-input-${autoId}`;
  const descriptionId = `${inputId}-description`;
  const errorId = `${inputId}-error`;
  const hasDescription = description != null && description !== false;
  const hasError = error != null && error !== false;

  // 화면에 보이는 순서(도움말 → 오류)대로 읽히게 한다. 쓰는 쪽이 준 id가 있으면 앞에 둔다.
  const describedBy =
    [describedByProp, hasDescription && descriptionId, hasError && errorId]
      .filter(Boolean)
      .join(' ') || undefined;

  return (
    <div className={cx('mg:flex mg:flex-col', className)}>
      <label htmlFor={inputId} className={hideLabel ? 'mg:sr-only' : labelStyle}>
        {label}
      </label>
      <input
        {...rest}
        ref={ref}
        id={inputId}
        aria-invalid={hasError ? true : rest['aria-invalid']}
        aria-describedby={describedBy}
        className={cx(
          fieldStyle,
          hasError ? 'mg:border-danger' : 'mg:border-line-field',
          inputClassName,
        )}
      />
      {hasDescription && (
        <p id={descriptionId} className={cx(messageStyle, 'mg:text-sub')}>
          {description}
        </p>
      )}
      {hasError && (
        <p id={errorId} className={cx(messageStyle, 'mg:text-danger')}>
          {error}
        </p>
      )}
    </div>
  );
});
