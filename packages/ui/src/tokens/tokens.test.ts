// @vitest-environment node
// (파일을 읽는 테스트라 DOM이 필요 없다. jsdom의 URL은 node:fs가 받지 않는다)
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { contrastRatio } from './contrast.js';

/** tokens.css에서 `--mg-이름: 값;`을 모두 읽는다. */
function readTokens(): Record<string, string> {
  const css = readFileSync(new URL('./tokens.css', import.meta.url), 'utf8').replace(
    /\/\*[\s\S]*?\*\//g,
    '',
  );
  const out: Record<string, string> = {};
  for (const m of css.matchAll(/--mg-([\w-]+)\s*:\s*([^;]+);/g)) {
    out[m[1]!] = m[2]!.replace(/\s+/g, ' ').trim();
  }
  return out;
}

const tokens = readTokens();
const rem = (px: number) => `${px / 16}rem`;

// ── 아래 기대값은 「malgeum-ui 토큰·부품 명세」 1~4장을 그대로 옮긴 것이다 ──

const SPEC_COLORS: Record<string, string> = {
  bg: '#ffffff',
  ink: '#1f2328',
  text: '#2d333a',
  sub: '#5b6470',
  line: '#e5e7eb',
  'line-strong': '#c9ced6',
  'line-field': '#838fa1',
  surface: '#f6f8fa',
  'neutral-weak': '#f1f3f5',
  primary: '#2b5fa8',
  'primary-hover': '#244f8c',
  'primary-weak': '#eaf1fb',
  positive: '#2e794d',
  'positive-weak': '#e8f4ec',
  danger: '#bb4129',
  'danger-weak': '#fbece8',
};

const SPEC_TEXT = [
  { name: 'display', px: 34, lineHeight: '1.3', weight: '700' },
  { name: 'title', px: 22, lineHeight: '1.4', weight: '700' },
  { name: 'emphasis', px: 17, lineHeight: '1.5', weight: '600' },
  { name: 'body', px: 15, lineHeight: '1.65', weight: '400' },
  { name: 'small', px: 14, lineHeight: '1.6', weight: '400' },
  { name: 'caption', px: 13, lineHeight: '1.5', weight: '400' },
  { name: 'eyebrow', px: 12, lineHeight: '1.5', weight: '700' },
];

const SPEC_SPACING_PX = [4, 8, 12, 16, 24, 32, 48];

const SPEC_RADIUS: Record<string, number> = { sm: 6, md: 10, lg: 14 };

/** [글자색, 바탕색, 명세에 적힌 대비, 기준] */
const SPEC_CONTRAST: [string, string, number, number][] = [
  ['ink', 'bg', 15.8, 4.5],
  ['text', 'bg', 12.76, 4.5],
  ['sub', 'bg', 6.0, 4.5],
  ['sub', 'surface', 5.63, 4.5],
  ['sub', 'primary-weak', 5.28, 4.5],
  ['bg', 'primary', 6.35, 4.5],
  ['bg', 'primary-hover', 8.16, 4.5],
  ['primary', 'primary-weak', 5.59, 4.5],
  ['positive', 'positive-weak', 4.69, 4.5],
  ['positive', 'bg', 5.31, 4.5],
  ['danger', 'danger-weak', 4.68, 4.5],
  ['danger', 'bg', 5.38, 4.5],
  ['line-field', 'bg', 3.28, 3.0],
  ['line-field', 'surface', 3.08, 3.0],
  ['primary', 'bg', 6.35, 3.0],
];

describe('tokens.css 값이 명세와 같다', () => {
  it.each(Object.entries(SPEC_COLORS))('색 %s = %s', (name, hex) => {
    expect(tokens[`color-${name}`]).toBe(hex);
  });

  it('색 토큰은 명세의 16개뿐이다', () => {
    const names = Object.keys(tokens).filter((k) => k.startsWith('color-'));
    expect(names.sort()).toEqual(
      Object.keys(SPEC_COLORS)
        .map((n) => `color-${n}`)
        .sort(),
    );
  });

  it('글꼴', () => {
    expect(tokens['font-sans']).toBe(
      "'Noto Sans KR', -apple-system, BlinkMacSystemFont, 'Apple SD Gothic Neo', 'Malgun Gothic', sans-serif",
    );
    expect([
      tokens['font-weight-regular'],
      tokens['font-weight-semibold'],
      tokens['font-weight-bold'],
    ]).toEqual(['400', '600', '700']);
  });

  it.each(SPEC_TEXT)('글자 $name: $px px / $lineHeight / $weight', (t) => {
    expect(tokens[`text-${t.name}`]).toBe(rem(t.px));
    expect(tokens[`text-${t.name}--line-height`]).toBe(t.lineHeight);
    expect(tokens[`text-${t.name}--font-weight`]).toBe(t.weight);
  });

  it('eyebrow 자간 0.12em', () => {
    expect(tokens['text-eyebrow--letter-spacing']).toBe('0.12em');
  });

  it('간격: 기본 단위 4px, 7단계', () => {
    expect(tokens['spacing']).toBe(rem(4));
    const steps = Object.keys(tokens).filter((k) => /^spacing-\d+$/.test(k));
    expect(steps.map((k) => tokens[k])).toEqual(SPEC_SPACING_PX.map(rem));
    // 단계 이름 n은 기본 단위의 n배 (Tailwind 간격 숫자와 같음)
    for (const k of steps) expect(tokens[k]).toBe(rem(4 * Number(k.split('-')[1])));
  });

  it.each(Object.entries(SPEC_RADIUS))('모서리 %s = %ipx', (name, px) => {
    expect(tokens[`radius-${name}`]).toBe(rem(px));
  });

  it('크기 값은 px을 쓰지 않는다 (rem 단위)', () => {
    for (const [k, v] of Object.entries(tokens)) {
      expect(v, k).not.toMatch(/\dpx/);
    }
  });
});

describe('색 대비 (WCAG 2.x)', () => {
  it('계산식 확인: 검정/흰색 = 21', () => {
    expect(contrastRatio('#000000', '#ffffff')).toBeCloseTo(21, 5);
  });

  it.each(SPEC_CONTRAST)('%s / %s = %f (기준 %f)', (fg, bg, documented, min) => {
    const ratio = contrastRatio(tokens[`color-${fg}`]!, tokens[`color-${bg}`]!);
    expect(ratio).toBeGreaterThanOrEqual(min);
    expect(Math.abs(ratio - documented)).toBeLessThanOrEqual(0.01);
  });

  it.each(['neutral-weak', 'primary-weak', 'positive-weak', 'danger-weak', 'surface'])(
    'text / %s 는 11.0 이상',
    (bg) => {
      expect(contrastRatio(tokens['color-text']!, tokens[`color-${bg}`]!)).toBeGreaterThanOrEqual(
        11.0,
      );
    },
  );

  it('line, line-strong은 3:1 미만 → 경계 단독 수단으로 쓰지 않는다 (명세 1장)', () => {
    expect(contrastRatio(tokens['color-line']!, tokens['color-bg']!)).toBeLessThan(3);
    expect(contrastRatio(tokens['color-line-strong']!, tokens['color-bg']!)).toBeLessThan(3);
  });
});
