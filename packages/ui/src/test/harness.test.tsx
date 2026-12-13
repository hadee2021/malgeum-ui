// 테스트 도구 자체가 제대로 도는지 확인한다. (axe가 실제로 위반을 잡아내는지)
import { render } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { cx } from '../utils/cx.js';
import { axeViolations, expectNoAxeViolations } from './axe.js';

describe('테스트 도구', () => {
  it('axe가 이름 없는 버튼을 위반으로 잡는다', async () => {
    const { container } = render(<button type="button" />);
    const ids = (await axeViolations(container)).map((v) => v.id);
    expect(ids).toContain('button-name');
  });

  it('axe 위반이 없으면 통과한다', async () => {
    const { container } = render(<button type="button">저장</button>);
    await expectNoAxeViolations(container);
  });

  it('cx는 거짓 값을 건너뛰고 합친다', () => {
    expect(cx('a', false, null, undefined, '', 'b')).toBe('a b');
  });
});
