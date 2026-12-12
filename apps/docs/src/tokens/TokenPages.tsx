import type { CSSProperties, ReactNode } from 'react';
import { contrastRatio } from '@ui-src/tokens/contrast.js';
import { colors, contrastPairs, radii, spacing, typography } from './tokenData';

/** tokens.css에 정의된 CSS 변수의 실제 값을 읽는다. */
function readVar(name: string): string {
  return getComputedStyle(document.documentElement).getPropertyValue(`--mg-${name}`).trim();
}

/** "0.9375rem" → "15px" (1rem = 16px 기준) */
function remToPx(value: string): string {
  const n = parseFloat(value);
  return value.endsWith('rem') ? `${+(n * 16).toFixed(2)}px` : value;
}

const s = {
  page: { display: 'flex', flexDirection: 'column', gap: 'var(--mg-spacing-8)', maxWidth: 1120 },
  eyebrow: {
    margin: '0 0 var(--mg-spacing-2)',
    fontSize: 'var(--mg-text-eyebrow)',
    fontWeight: 'var(--mg-text-eyebrow--font-weight)',
    letterSpacing: 'var(--mg-text-eyebrow--letter-spacing)',
    color: 'var(--mg-color-sub)',
  },
  h1: {
    margin: '0 0 var(--mg-spacing-2)',
    fontSize: 'var(--mg-text-display)',
    lineHeight: 'var(--mg-text-display--line-height)',
    fontWeight: 'var(--mg-text-display--font-weight)',
    color: 'var(--mg-color-ink)',
  },
  h2: {
    margin: '0 0 var(--mg-spacing-3)',
    fontSize: 'var(--mg-text-title)',
    lineHeight: 'var(--mg-text-title--line-height)',
    fontWeight: 'var(--mg-text-title--font-weight)',
    color: 'var(--mg-color-ink)',
  },
  lead: { margin: 0, color: 'var(--mg-color-sub)', maxWidth: 720 },
  card: {
    border: '1px solid var(--mg-color-line)',
    borderRadius: 'var(--mg-radius-lg)',
    padding: 'var(--mg-spacing-4)',
  },
  code: { fontFamily: 'ui-monospace, Consolas, monospace', fontSize: '0.8125rem' },
  caption: { fontSize: 'var(--mg-text-caption)', color: 'var(--mg-color-sub)' },
  table: { width: '100%', borderCollapse: 'collapse', fontSize: 'var(--mg-text-small)' },
  th: {
    textAlign: 'left',
    fontWeight: 400,
    fontSize: 'var(--mg-text-caption)',
    color: 'var(--mg-color-sub)',
    padding: 'var(--mg-spacing-2) var(--mg-spacing-3) var(--mg-spacing-2) 0',
    borderBottom: '1px solid var(--mg-color-line)',
  },
  td: {
    padding: 'var(--mg-spacing-2) var(--mg-spacing-3) var(--mg-spacing-2) 0',
    borderBottom: '1px solid var(--mg-color-line)',
    verticalAlign: 'middle',
  },
  num: { textAlign: 'right', fontVariantNumeric: 'tabular-nums' },
} satisfies Record<string, CSSProperties>;

function Page({
  eyebrow,
  title,
  lead,
  children,
}: {
  eyebrow: string;
  title: string;
  lead: ReactNode;
  children: ReactNode;
}) {
  return (
    <div style={s.page}>
      <header>
        <p style={s.eyebrow}>{eyebrow}</p>
        <h1 style={s.h1}>{title}</h1>
        <p style={s.lead}>{lead}</p>
      </header>
      {children}
    </div>
  );
}

function Pass({ ok }: { ok: boolean }) {
  return (
    <span
      style={{
        display: 'inline-block',
        padding: '0.125rem 0.625rem',
        borderRadius: 'var(--mg-radius-sm)',
        fontSize: 'var(--mg-text-caption)',
        fontWeight: 600,
        background: ok ? 'var(--mg-color-positive-weak)' : 'var(--mg-color-danger-weak)',
        color: ok ? 'var(--mg-color-positive)' : 'var(--mg-color-danger)',
      }}
    >
      {ok ? '통과' : '미달'}
    </span>
  );
}

// ─────────────────────────────── 색 ───────────────────────────────

export function ColorTokens() {
  const hex = Object.fromEntries(colors.map((c) => [c.name, readVar(`color-${c.name}`)]));
  const ratio = (fg: string, bg: string) => contrastRatio(hex[fg]!, hex[bg]!);

  return (
    <Page
      eyebrow="TOKENS · 색"
      title="색"
      lead="흰 바탕과 차분한 파랑. 의미가 있는 색은 옅은 배경색과 짝을 이룹니다. 아래 값과 대비는 화면에서 tokens.css를 직접 읽어 계산한 것입니다."
    >
      <section>
        <h2 style={s.h2}>팔레트</h2>
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fill, minmax(12.5rem, 1fr))',
            gap: 'var(--mg-spacing-4)',
          }}
        >
          {colors.map((c) => {
            const onWhite = ratio(c.name, 'bg');
            return (
              <div
                key={c.name}
                style={{ display: 'flex', flexDirection: 'column', gap: '0.375rem' }}
              >
                <div
                  aria-hidden
                  style={{
                    height: '3.5rem',
                    borderRadius: 'var(--mg-radius-md)',
                    background: `var(--mg-color-${c.name})`,
                    border: '1px solid var(--mg-color-line)',
                  }}
                />
                <strong
                  style={{ color: 'var(--mg-color-ink)', fontSize: 'var(--mg-text-caption)' }}
                >
                  {c.name}
                </strong>
                <span style={s.caption}>
                  <code style={s.code}>{hex[c.name]}</code> · {c.usage}
                </span>
                <span style={s.caption}>
                  흰 바탕 대비 <b style={{ color: 'var(--mg-color-ink)' }}>{onWhite.toFixed(2)}</b>
                </span>
                <code style={{ ...s.code, ...s.caption }}>--mg-color-{c.name}</code>
              </div>
            );
          })}
        </div>
      </section>

      <section>
        <h2 style={s.h2}>대비 확인 (WCAG 2.x)</h2>
        <p style={{ ...s.lead, marginBottom: 'var(--mg-spacing-3)' }}>
          글자는 4.5:1, 입력창 경계와 포커스 표시는 3:1 이상. <code style={s.code}>line</code>·
          <code style={s.code}>line-strong</code>은 3:1이 안 되어 부품 경계를 알리는 유일한 수단으로
          쓰지 않습니다. 비활성 상태는 기준의 예외입니다.
        </p>
        <div style={{ overflowX: 'auto' }}>
          <table style={s.table}>
            <thead>
              <tr>
                <th scope="col" style={s.th}>
                  보기
                </th>
                <th scope="col" style={s.th}>
                  앞 / 뒤
                </th>
                <th scope="col" style={s.th}>
                  쓰임
                </th>
                <th scope="col" style={{ ...s.th, ...s.num }}>
                  대비
                </th>
                <th scope="col" style={{ ...s.th, ...s.num }}>
                  기준
                </th>
                <th scope="col" style={s.th}>
                  판정
                </th>
              </tr>
            </thead>
            <tbody>
              {contrastPairs.map((p) => {
                const r = ratio(p.fg, p.bg);
                const isBorder = p.min === 3;
                return (
                  <tr key={`${p.fg}/${p.bg}`}>
                    <td style={s.td}>
                      {isBorder ? (
                        <span
                          aria-hidden
                          style={{
                            display: 'inline-block',
                            width: '4.5rem',
                            height: '1.75rem',
                            background: `var(--mg-color-${p.bg})`,
                            border: `2px solid var(--mg-color-${p.fg})`,
                            borderRadius: 'var(--mg-radius-md)',
                          }}
                        />
                      ) : (
                        <span
                          aria-hidden
                          style={{
                            display: 'inline-block',
                            padding: '0.125rem 0.625rem',
                            background: `var(--mg-color-${p.bg})`,
                            color: `var(--mg-color-${p.fg})`,
                            border: '1px solid var(--mg-color-line)',
                            borderRadius: 'var(--mg-radius-sm)',
                            fontWeight: 600,
                          }}
                        >
                          가나다 123
                        </span>
                      )}
                    </td>
                    <td style={s.td}>
                      <code style={s.code}>
                        {p.fg} / {p.bg}
                      </code>
                    </td>
                    <td style={s.td}>{p.usage}</td>
                    <td
                      style={{ ...s.td, ...s.num, color: 'var(--mg-color-ink)', fontWeight: 600 }}
                    >
                      {r.toFixed(2)}
                    </td>
                    <td style={{ ...s.td, ...s.num }}>{p.min}:1</td>
                    <td style={s.td}>
                      <Pass ok={r >= p.min} />
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>
    </Page>
  );
}

// ─────────────────────────────── 글자 ───────────────────────────────

export function TypographyTokens() {
  return (
    <Page
      eyebrow="TOKENS · 글자"
      title="글자"
      lead={
        <>
          글꼴은 <code style={s.code}>{readVar('font-sans')}</code>. 굵기는 400 · 600 · 700. 글꼴
          파일은 패키지에 들어 있지 않으니 쓰는 쪽에서 불러옵니다(이 문서 사이트는 Google Fonts로
          불러옴).
        </>
      }
    >
      <div style={{ ...s.card, display: 'flex', flexDirection: 'column' }}>
        {typography.map((t, i) => {
          const size = readVar(`text-${t.name}`);
          const lh = readVar(`text-${t.name}--line-height`);
          const fw = readVar(`text-${t.name}--font-weight`);
          const ls = t.name === 'eyebrow' ? readVar('text-eyebrow--letter-spacing') : undefined;
          return (
            <div
              key={t.name}
              style={{
                display: 'grid',
                gridTemplateColumns: 'minmax(11rem, 14rem) 1fr',
                gap: 'var(--mg-spacing-4)',
                alignItems: 'baseline',
                padding: 'var(--mg-spacing-3) 0',
                borderTop: i ? '1px solid var(--mg-color-line)' : undefined,
              }}
            >
              <div style={{ display: 'flex', flexDirection: 'column' }}>
                <strong style={{ color: 'var(--mg-color-ink)' }}>{t.name}</strong>
                <span style={s.caption}>
                  {remToPx(size)} ({size}) · 줄 높이 {lh} · 굵기 {fw}
                  {ls ? ` · 자간 ${ls}` : ''}
                </span>
                <span style={s.caption}>{t.usage}</span>
              </div>
              <span
                style={{
                  fontSize: `var(--mg-text-${t.name})`,
                  lineHeight: `var(--mg-text-${t.name}--line-height)`,
                  fontWeight: `var(--mg-text-${t.name}--font-weight)`,
                  letterSpacing: ls ? 'var(--mg-text-eyebrow--letter-spacing)' : undefined,
                  color:
                    t.name === 'caption' || t.name === 'eyebrow'
                      ? 'var(--mg-color-sub)'
                      : ['display', 'title', 'emphasis'].includes(t.name)
                        ? 'var(--mg-color-ink)'
                        : undefined,
                }}
              >
                {t.sample}
              </span>
            </div>
          );
        })}
      </div>
    </Page>
  );
}

// ─────────────────────────────── 간격 ───────────────────────────────

export function SpacingTokens() {
  return (
    <Page
      eyebrow="TOKENS · 간격"
      title="간격"
      lead={
        <>
          4의 배수 7단계. 기본 단위 <code style={s.code}>--mg-spacing</code> ={' '}
          {remToPx(readVar('spacing'))}. 단계 숫자는 기본 단위의 배수라 Tailwind 간격 숫자(
          <code style={s.code}>mg:p-4</code> = 16px)와 같습니다.
        </>
      }
    >
      <div style={s.card}>
        <table style={s.table}>
          <thead>
            <tr>
              <th scope="col" style={s.th}>
                토큰
              </th>
              <th scope="col" style={{ ...s.th, ...s.num }}>
                값
              </th>
              <th scope="col" style={s.th}>
                보기
              </th>
            </tr>
          </thead>
          <tbody>
            {spacing.map((n) => {
              const v = readVar(`spacing-${n}`);
              return (
                <tr key={n}>
                  <td style={s.td}>
                    <code style={s.code}>--mg-spacing-{n}</code>
                  </td>
                  <td style={{ ...s.td, ...s.num }}>
                    {remToPx(v)} <span style={s.caption}>({v})</span>
                  </td>
                  <td style={{ ...s.td, width: '60%' }}>
                    <div
                      aria-hidden
                      style={{
                        width: `var(--mg-spacing-${n})`,
                        height: `var(--mg-spacing-${n})`,
                        background: 'var(--mg-color-primary)',
                      }}
                    />
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </Page>
  );
}

// ─────────────────────────────── 모서리 ───────────────────────────────

export function RadiusTokens() {
  return (
    <Page eyebrow="TOKENS · 모서리" title="모서리" lead="모서리는 세 가지.">
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 'var(--mg-spacing-4)' }}>
        {radii.map((r) => {
          const v = readVar(`radius-${r.name}`);
          return (
            <div key={r.name} style={{ display: 'flex', flexDirection: 'column', gap: '0.375rem' }}>
              <div
                aria-hidden
                style={{
                  width: '8rem',
                  height: '5rem',
                  border: '1px solid var(--mg-color-line-field)',
                  background: 'var(--mg-color-surface)',
                  borderRadius: `var(--mg-radius-${r.name})`,
                }}
              />
              <strong style={{ color: 'var(--mg-color-ink)', fontSize: 'var(--mg-text-caption)' }}>
                radius-{r.name}
              </strong>
              <span style={s.caption}>
                {remToPx(v)} ({v}) · {r.usage}
              </span>
            </div>
          );
        })}
      </div>
    </Page>
  );
}
