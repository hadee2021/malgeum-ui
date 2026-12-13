import type { ReactNode } from 'react';

/** "상태 모음" 스토리에서 각 상태에 이름표를 붙여 나란히 보여 준다. (문서 화면 전용) */
export function StateGrid({
  columns = 4,
  cellMax = 'max-content',
  children,
}: {
  columns?: number;
  /** 칸 최대 폭. 폭 100%인 부품(입력창 등)은 '18rem'처럼 정한다. */
  cellMax?: string;
  children: ReactNode;
}) {
  return (
    <div
      style={{
        display: 'grid',
        gridTemplateColumns: `repeat(${columns}, minmax(10rem, ${cellMax}))`,
        gap: 'var(--mg-spacing-6)',
        alignItems: 'start',
      }}
    >
      {children}
    </div>
  );
}

export function StateCell({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--mg-spacing-2)' }}>
      <span
        style={{
          fontSize: 'var(--mg-text-caption)',
          lineHeight: 'var(--mg-text-caption--line-height)',
          color: 'var(--mg-color-sub)',
        }}
      >
        {label}
      </span>
      <div>{children}</div>
    </div>
  );
}
