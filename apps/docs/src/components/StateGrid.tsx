import type { ReactNode } from 'react';

/** "상태 모음" 스토리에서 각 상태에 이름표를 붙여 나란히 보여 준다. (문서 화면 전용) */
export function StateGrid({ columns = 4, children }: { columns?: number; children: ReactNode }) {
  return (
    <div
      style={{
        display: 'grid',
        gridTemplateColumns: `repeat(${columns}, minmax(10rem, max-content))`,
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
