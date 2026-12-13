import { forwardRef, type ComponentPropsWithoutRef, type ReactNode } from 'react';
import { cx } from '../../utils/cx.js';

export type CalloutVariant = 'neutral' | 'primary' | 'positive' | 'danger';

export interface CalloutProps extends Omit<ComponentPropsWithoutRef<'div'>, 'title'> {
  /** 종류. 기본 `neutral`. 색만으로 뜻을 전하지 않도록 글(제목·본문)이 뜻을 담아야 한다. */
  variant?: CalloutVariant;
  /** 제목(선택). 본문 위에 굵게 따로 한 줄로 보인다. */
  title?: ReactNode;
  /**
   * 나중에 나타나거나 바뀌는 안내면 `true`: `role="status"`가 붙어 스크린 리더가 읽어 준다.
   * 처음부터 화면에 있는 안내에는 쓰지 않는다(기본 `false`, role 없음).
   * 상자는 미리 그려 두고 내용만 바꿔야 변경이 읽힌다.
   */
  live?: boolean;
}

// 명세 5장 Callout: radius-md, 안쪽 12px 14px, small. 바탕은 종류별, 글자는 text.
const base = 'mg:box-border mg:rounded-md mg:px-3.5 mg:py-3 mg:text-small mg:text-text';

const variants: Record<CalloutVariant, string> = {
  neutral: 'mg:bg-surface',
  primary: 'mg:bg-primary-weak',
  positive: 'mg:bg-positive-weak',
  danger: 'mg:bg-danger-weak',
};

const titleStyle = 'mg:m-0 mg:font-bold mg:text-ink';

/** 알림 상자. 기본은 항상 보이는 안내(role 없음), `live`면 `role="status"`. */
export const Callout = forwardRef<HTMLDivElement, CalloutProps>(function Callout(
  { variant = 'neutral', title, live = false, className, children, ...rest },
  ref,
) {
  const hasTitle = title != null && title !== false;
  return (
    <div
      role={live ? 'status' : undefined}
      {...rest}
      ref={ref}
      className={cx(base, variants[variant], className)}
    >
      {hasTitle && <p className={titleStyle}>{title}</p>}
      {children}
    </div>
  );
});
