import { forwardRef, type ComponentPropsWithoutRef } from 'react';
import { cx } from '../../utils/cx.js';

export type ChipVariant = 'neutral' | 'primary' | 'positive' | 'danger';

export interface ChipProps extends ComponentPropsWithoutRef<'span'> {
  /** 종류. 기본 `neutral`. 색만으로 뜻을 전하지 않도록 글자가 뜻을 담아야 한다. */
  variant?: ChipVariant;
}

// 명세 5장 Chip: radius-sm, 안쪽 2px 10px, caption.
const base = cx(
  'mg:box-border mg:inline-flex mg:items-center mg:rounded-sm mg:px-2.5 mg:py-0.5',
  'mg:text-caption mg:whitespace-nowrap',
);

const variants: Record<ChipVariant, string> = {
  neutral: 'mg:bg-neutral-weak mg:text-text mg:font-regular',
  primary: 'mg:bg-primary-weak mg:text-primary mg:font-semibold',
  positive: 'mg:bg-positive-weak mg:text-positive mg:font-semibold',
  danger: 'mg:bg-danger-weak mg:text-danger mg:font-semibold',
};

/**
 * 누를 수 없는 이름표(`<span>`). 클릭·선택·삭제 기능이 없어서 44px 규칙 대상이 아니다.
 */
export const Chip = forwardRef<HTMLSpanElement, ChipProps>(function Chip(
  { variant = 'neutral', className, ...rest },
  ref,
) {
  return <span {...rest} ref={ref} className={cx(base, variants[variant], className)} />;
});
