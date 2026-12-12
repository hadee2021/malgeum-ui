'use client';

// 임시 확인용 부품 (S1-1 U6에서 삭제).
// 빌드 후 "use client"가 남는지, Next 서버 컴포넌트 페이지에서 오류 없이 쓰이는지 확인한다.
import { useState } from 'react';

export function ClientProbe() {
  const [count, setCount] = useState(0);
  return (
    <button
      type="button"
      onClick={() => setCount((c) => c + 1)}
      className="mg:inline-flex mg:min-h-11 mg:items-center mg:rounded-md mg:border mg:border-primary mg:bg-primary mg:px-[1.125rem] mg:font-sans mg:text-body mg:font-semibold mg:text-bg mg:hover:bg-primary-hover mg:focus-visible:outline-2 mg:focus-visible:outline-offset-2 mg:focus-visible:outline-primary"
    >
      눌린 횟수 {count}
    </button>
  );
}
