import { Button } from 'malgeum-ui';
import preview from '../../.storybook/preview';
import { StateCell, StateGrid } from './StateGrid';

const meta = preview.meta({
  title: '부품/Button',
  component: Button,
  args: { children: '저장하기', variant: 'primary', disabled: false },
  argTypes: {
    variant: { control: 'inline-radio', options: ['primary', 'secondary'] },
    href: { control: 'text' },
  },
  parameters: {
    docs: {
      description: {
        component:
          '기본은 `<button type="button">`, `href`를 주면 같은 모양의 `<a>`로 그립니다. ' +
          '높이·너비 44px 이상, 키보드 포커스에만 외곽선이 보입니다. ' +
          '링크 모양의 비활성은 `aria-disabled="true"`와 함께 `href`를 지워 이동을 막습니다.',
      },
    },
  },
});

export const Primary = meta.story({ name: '기본(primary)' });

export const Secondary = meta.story({ name: '보조(secondary)', args: { variant: 'secondary' } });

export const Disabled = meta.story({ name: '비활성', args: { disabled: true } });

export const AsLink = meta.story({
  name: '링크 모양',
  args: { href: '#guide', children: '안내 보기' },
});

export const DisabledLink = meta.story({
  name: '링크 모양 비활성',
  args: { href: '#guide', children: '안내 보기', disabled: true },
});

/** 상태를 고정해서 보여 준다. hover·focus는 pseudo-states 애드온이 강제로 켠다. */
export const AllStates = meta.story({
  name: '상태 모음',
  parameters: {
    controls: { disable: true },
    pseudo: {
      hover: ['#p-hover', '#s-hover', '#l-hover'],
      focusVisible: ['#p-focus', '#s-focus', '#l-focus'],
    },
  },
  render: () => (
    <StateGrid>
      <StateCell label="primary · 기본">
        <Button>저장하기</Button>
      </StateCell>
      <StateCell label="primary · hover">
        <Button id="p-hover">저장하기</Button>
      </StateCell>
      <StateCell label="primary · focus">
        <Button id="p-focus">저장하기</Button>
      </StateCell>
      <StateCell label="primary · 비활성">
        <Button disabled>저장하기</Button>
      </StateCell>

      <StateCell label="secondary · 기본">
        <Button variant="secondary">취소</Button>
      </StateCell>
      <StateCell label="secondary · hover">
        <Button id="s-hover" variant="secondary">
          취소
        </Button>
      </StateCell>
      <StateCell label="secondary · focus">
        <Button id="s-focus" variant="secondary">
          취소
        </Button>
      </StateCell>
      <StateCell label="secondary · 비활성">
        <Button variant="secondary" disabled>
          취소
        </Button>
      </StateCell>

      <StateCell label="링크 · 기본">
        <Button href="#guide">안내 보기</Button>
      </StateCell>
      <StateCell label="링크 · hover">
        <Button id="l-hover" href="#guide">
          안내 보기
        </Button>
      </StateCell>
      <StateCell label="링크 · focus">
        <Button id="l-focus" href="#guide">
          안내 보기
        </Button>
      </StateCell>
      <StateCell label="링크 · 비활성">
        <Button href="#guide" disabled>
          안내 보기
        </Button>
      </StateCell>
    </StateGrid>
  ),
});
