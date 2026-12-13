import { forwardRef, type ComponentPropsWithoutRef, type Ref } from 'react';
import { cx, focusRing } from '../../utils/cx.js';

export type ButtonVariant = 'primary' | 'secondary';

interface ButtonOwnProps {
  /** 모양. 기본 `primary` */
  variant?: ButtonVariant;
  /**
   * 비활성. `<button>`은 `disabled` 속성을 쓰고, 링크(`href`)는 `aria-disabled="true"`를 붙이고
   * `href`를 지워 이동을 막는다.
   */
  disabled?: boolean;
}

/** `<button>`으로 그린다. `type` 기본값은 `"button"`. */
export type ButtonAsButtonProps = ButtonOwnProps &
  Omit<ComponentPropsWithoutRef<'button'>, keyof ButtonOwnProps> & { href?: undefined };

/** `href`가 있으면 같은 모양의 `<a>`로 그린다. */
export type ButtonAsLinkProps = ButtonOwnProps &
  Omit<ComponentPropsWithoutRef<'a'>, keyof ButtonOwnProps> & { href: string };

export type ButtonProps = ButtonAsButtonProps | ButtonAsLinkProps;

// 명세 5장 Button: 높이 최소 44px, 좌우 18px, radius-md, body 600.
// Preflight가 없으므로 브라우저 기본 모양(글꼴·테두리·밑줄·여백)을 부품이 직접 정리한다.
const base = cx(
  'mg:box-border mg:inline-flex mg:items-center mg:justify-center mg:gap-2',
  'mg:min-h-11 mg:min-w-11 mg:m-0 mg:px-4.5 mg:py-2',
  'mg:rounded-md mg:border',
  'mg:[font-family:inherit] mg:text-body mg:font-semibold mg:text-center mg:no-underline',
  focusRing,
);

const variants: Record<ButtonVariant, string> = {
  primary: cx(
    'mg:cursor-pointer mg:bg-primary mg:text-bg mg:border-primary',
    'mg:hover:bg-primary-hover mg:hover:border-primary-hover',
  ),
  secondary: cx(
    'mg:cursor-pointer mg:bg-bg mg:text-ink mg:border-line-strong',
    'mg:hover:bg-surface',
  ),
};

const disabledStyle = 'mg:cursor-default mg:bg-surface mg:text-sub mg:border-line';

/**
 * 버튼. 기본은 `<button type="button">`, `href`를 주면 같은 모양의 `<a>`로 그린다.
 * 상태(hook)가 없어서 `"use client"`가 필요 없다.
 */
export const Button = forwardRef<HTMLButtonElement | HTMLAnchorElement, ButtonProps>(
  function Button(props, ref) {
    const className = cx(
      base,
      props.disabled ? disabledStyle : variants[props.variant ?? 'primary'],
      props.className,
    );

    if (props.href !== undefined) {
      const { variant, disabled, className: _c, href, onClick, ...rest } = props;
      const anchorRef = ref as Ref<HTMLAnchorElement>;
      if (disabled) {
        // href가 없는 <a>는 이동하지 않고 탭 순서에서도 빠진다(비활성 <button>과 같은 동작).
        // href가 없으면 링크 역할도 사라지므로 role="link"로 되살린다. onClick도 넘기지 않는다.
        return (
          <a {...rest} ref={anchorRef} role="link" aria-disabled="true" className={className} />
        );
      }
      return <a {...rest} ref={anchorRef} href={href} onClick={onClick} className={className} />;
    }

    const { variant, className: _c, href, type = 'button', ...rest } = props;
    return (
      <button {...rest} ref={ref as Ref<HTMLButtonElement>} type={type} className={className} />
    );
  },
);
