/** 클래스 이름을 합친다. 거짓 값은 건너뛴다. */
export function cx(...parts: Array<string | false | null | undefined>): string {
  return parts.filter(Boolean).join(' ');
}

/**
 * 포커스 표시 (명세 5장 공통): :focus-visible에 2px primary 외곽선, 2px 띄움.
 * 마우스 클릭에는 보이지 않고 키보드 이동에는 항상 보인다.
 */
export const focusRing =
  'mg:focus-visible:outline-2 mg:focus-visible:outline-offset-2 mg:focus-visible:outline-primary';
