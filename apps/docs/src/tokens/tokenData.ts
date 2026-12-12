// 토큰 페이지에 보여 줄 이름과 쓰임 (토큰·부품 명세 1~4장).
// 값은 여기 적지 않는다. 화면에서 tokens.css의 CSS 변수를 읽어 표시한다.

export const colors = [
  { name: 'bg', usage: '기본 바탕' },
  { name: 'ink', usage: '제목, 강조 글자, 링크 hover' },
  { name: 'text', usage: '본문' },
  { name: 'sub', usage: '보조 글, 표 머리, 도움말, placeholder' },
  { name: 'line', usage: '구분선, 카드 테두리, 비활성 테두리' },
  { name: 'line-strong', usage: '보조 버튼 테두리' },
  { name: 'line-field', usage: '입력창 테두리' },
  { name: 'surface', usage: '옅은 면, 알림 상자, 비활성 바탕' },
  { name: 'neutral-weak', usage: '기본 칩 바탕' },
  { name: 'primary', usage: '강조, 링크, 기본 버튼, 선택된 탭, 포커스 표시' },
  { name: 'primary-hover', usage: '기본 버튼 hover' },
  { name: 'primary-weak', usage: '강조 배경' },
  { name: 'positive', usage: '긍정' },
  { name: 'positive-weak', usage: '긍정 배경' },
  { name: 'danger', usage: '경고, 오류' },
  { name: 'danger-weak', usage: '경고 배경' },
] as const;

export type ColorName = (typeof colors)[number]['name'];

/** 명세 1장 "대비 확인"의 조합. [글자(앞), 바탕(뒤), 기준, 쓰임] */
export const contrastPairs: { fg: ColorName; bg: ColorName; min: 3 | 4.5; usage: string }[] = [
  { fg: 'ink', bg: 'bg', min: 4.5, usage: '제목' },
  { fg: 'text', bg: 'bg', min: 4.5, usage: '본문' },
  { fg: 'sub', bg: 'bg', min: 4.5, usage: '보조 글' },
  { fg: 'sub', bg: 'surface', min: 4.5, usage: '옅은 면 위 보조 글' },
  { fg: 'sub', bg: 'primary-weak', min: 4.5, usage: '강조 배경 위 보조 글' },
  { fg: 'bg', bg: 'primary', min: 4.5, usage: '기본 버튼 글자' },
  { fg: 'bg', bg: 'primary-hover', min: 4.5, usage: '기본 버튼 글자 (hover)' },
  { fg: 'primary', bg: 'primary-weak', min: 4.5, usage: '강조 칩' },
  { fg: 'positive', bg: 'positive-weak', min: 4.5, usage: '긍정 칩' },
  { fg: 'positive', bg: 'bg', min: 4.5, usage: '긍정 글자' },
  { fg: 'danger', bg: 'danger-weak', min: 4.5, usage: '경고 칩' },
  { fg: 'danger', bg: 'bg', min: 4.5, usage: '오류 문구' },
  { fg: 'text', bg: 'neutral-weak', min: 4.5, usage: '기본 칩' },
  { fg: 'text', bg: 'primary-weak', min: 4.5, usage: '강조 알림 상자' },
  { fg: 'text', bg: 'positive-weak', min: 4.5, usage: '긍정 알림 상자' },
  { fg: 'text', bg: 'danger-weak', min: 4.5, usage: '경고 알림 상자' },
  { fg: 'line-field', bg: 'bg', min: 3, usage: '입력창 경계 (WCAG 1.4.11)' },
  { fg: 'line-field', bg: 'surface', min: 3, usage: '비활성 입력창 경계' },
  { fg: 'primary', bg: 'bg', min: 3, usage: '포커스 표시' },
];

export const typography = [
  { name: 'display', usage: '페이지 제목', sample: '구조를 한눈에 보는 화면' },
  { name: 'title', usage: '소제목', sample: '조기상환 기준과 낙인' },
  { name: 'emphasis', usage: '카드 제목, 강조', sample: 'AI가 뽑은 구조' },
  { name: 'body', usage: '본문 (기본)', sample: '설명은 이 크기로 씁니다. 숫자 1,234,567' },
  {
    name: 'small',
    usage: '표 칸, 알림 상자 본문',
    sample: '기준일과 고지 문구처럼 항상 보여야 하는 안내',
  },
  { name: 'caption', usage: '보조 글, 도움말, 칩, 표 머리', sample: '출처와 기준일' },
  { name: 'eyebrow', usage: '구역 이름 (자간 0.12em)', sample: 'DESIGN SYSTEM · 구역 이름' },
] as const;

export const spacing = [1, 2, 3, 4, 6, 8, 12] as const;

export const radii = [
  { name: 'sm', usage: '칩' },
  { name: 'md', usage: '버튼, 입력창, 알림 상자' },
  { name: 'lg', usage: '카드' },
] as const;
