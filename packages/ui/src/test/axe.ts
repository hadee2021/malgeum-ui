// axe-core 접근성 검사 도우미.
// jsdom은 화면을 그리지 않아 색 대비(color-contrast)를 계산하지 못한다(axe가 "판단 불가"로 둠).
// 색 대비는 토큰 테스트(tokens.test.ts)와 Storybook a11y 애드온(실제 브라우저)이 맡는다.
import axe from 'axe-core';
import { expect } from 'vitest';

/** 요소 안의 axe 위반 목록을 돌려준다. */
export async function axeViolations(container: Element): Promise<axe.Result[]> {
  const results = await axe.run(container, {
    resultTypes: ['violations'],
  });
  return results.violations;
}

/** axe 위반이 0건이어야 한다. 실패하면 규칙 이름과 걸린 요소를 보여 준다. */
export async function expectNoAxeViolations(container: Element): Promise<void> {
  const violations = await axeViolations(container);
  const summary = violations.map(
    (v) => `${v.id}: ${v.help}\n  ${v.nodes.map((n) => n.html).join('\n  ')}`,
  );
  expect(summary, 'axe 위반').toEqual([]);
}
