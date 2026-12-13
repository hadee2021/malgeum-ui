// Vitest 공통 준비. (배포물에 들어가지 않는다: tsconfig.build.json에서 제외)
import '@testing-library/jest-dom/vitest';
import { cleanup } from '@testing-library/react';
import { afterEach } from 'vitest';

// axe-core는 아이콘 글꼴 판별에 canvas를 쓰려 한다. jsdom에는 canvas가 없어 경고만 찍히므로 null을 돌려준다.
// (node 환경으로 도는 토큰 테스트에는 HTMLCanvasElement가 없다)
if (typeof HTMLCanvasElement !== 'undefined') {
  HTMLCanvasElement.prototype.getContext = () => null;
}

// Vitest globals를 켜지 않았으므로 Testing Library 자동 정리가 돌지 않는다. 직접 정리한다.
afterEach(() => {
  cleanup();
});
