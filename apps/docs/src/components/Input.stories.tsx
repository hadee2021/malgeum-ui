import { Input } from 'malgeum-ui';
import preview from '../../.storybook/preview';
import { StateCell, StateGrid } from './StateGrid';

const meta = preview.meta({
  title: '부품/Input',
  component: Input,
  args: { label: '이메일', placeholder: 'name@example.com' },
  argTypes: {
    label: { control: 'text' },
    description: { control: 'text' },
    error: { control: 'text' },
  },
  decorators: [
    // 입력창은 폭 100%라 문서 화면에서는 폭을 줄여 보여 준다(상태 모음은 제외).
    (Story, { parameters }) =>
      parameters.wide ? (
        <Story />
      ) : (
        <div style={{ maxWidth: '22rem' }}>
          <Story />
        </div>
      ),
  ],
  parameters: {
    docs: {
      description: {
        component:
          '라벨(위) → 입력창 → 도움말·오류(아래). 라벨은 필수이고 `<label for>`로 연결됩니다. ' +
          '도움말과 오류 문구는 `aria-describedby`로 함께 연결되고, 오류가 있으면 `aria-invalid="true"`가 됩니다. ' +
          '`className`은 바깥 상자, 나머지 속성은 `<input>`에 붙습니다.',
      },
    },
  },
});

export const Default = meta.story({ name: '기본' });

export const WithDescription = meta.story({
  name: '도움말',
  args: { description: '로그인할 때 쓰는 주소예요.' },
});

export const WithError = meta.story({
  name: '오류',
  args: {
    description: '로그인할 때 쓰는 주소예요.',
    error: '이메일 형식이 아니에요. @를 넣어 주세요.',
    defaultValue: 'name.example.com',
  },
});

export const Disabled = meta.story({
  name: '비활성',
  args: { disabled: true, defaultValue: 'name@example.com' },
});

export const HiddenLabel = meta.story({
  name: '라벨 숨김',
  args: { label: '검색어', hideLabel: true, placeholder: '검색어를 입력하세요' },
  parameters: {
    docs: {
      description: {
        story: '라벨이 화면에 보이지 않아도 스크린 리더는 "검색어"로 읽습니다.',
      },
    },
  },
});

/** 상태를 고정해서 보여 준다. focus는 pseudo-states 애드온이 강제로 켠다. 입력창은 hover 모양이 없다. */
export const AllStates = meta.story({
  name: '상태 모음',
  parameters: {
    wide: true,
    controls: { disable: true },
    pseudo: { focusVisible: ['#in-focus', '#in-error-focus'] },
  },
  render: () => (
    <StateGrid columns={3} cellMax="18rem">
      <StateCell label="기본">
        <Input label="이메일" placeholder="name@example.com" description="도움말 문구" />
      </StateCell>
      <StateCell label="입력됨">
        <Input label="이메일" defaultValue="name@example.com" description="도움말 문구" />
      </StateCell>
      <StateCell label="focus">
        <Input id="in-focus" label="이메일" placeholder="name@example.com" />
      </StateCell>
      <StateCell label="오류">
        <Input
          label="이메일"
          defaultValue="name.example.com"
          description="도움말 문구"
          error="이메일 형식이 아니에요."
        />
      </StateCell>
      <StateCell label="오류 · focus">
        <Input
          id="in-error-focus"
          label="이메일"
          defaultValue="name.example.com"
          error="이메일 형식이 아니에요."
        />
      </StateCell>
      <StateCell label="비활성">
        <Input label="이메일" defaultValue="name@example.com" disabled />
      </StateCell>
    </StateGrid>
  ),
});
