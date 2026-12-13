# malgeum-ui

흰 바탕과 차분한 파랑의 범용 React 디자인 시스템. Tailwind CSS v4로 만들고, 컴파일된 CSS와 컴포넌트를 함께 배포합니다. 접근성(WCAG 2.x)을 기본값으로 둡니다.

> **상태: 개발 중 (npm 미배포).** 토큰(색·글자·간격·모서리), 빌드 체계, 부품 6개(Button, Input, Tabs, Chip, Table, Callout)까지 되어 있습니다. 다음 단계에서 `0.1.0`으로 npm에 배포할 예정입니다.

## 특징

- **CSS 한 줄이면 끝.** 쓰는 쪽에 Tailwind 설정을 요구하지 않습니다.
- **쓰는 쪽 페이지를 건드리지 않음.** 기본 리셋(Preflight)을 넣지 않고, 모든 클래스에 `mg:` 접두사가 붙습니다. 빈 Next 프로젝트에서 불러와도 일반 요소의 계산된 스타일이 바뀌지 않는 것을 확인했습니다.
- **덮어쓰기 쉬움.** 모든 규칙이 CSS cascade layer(`theme`, `utilities`) 안에 있어서, 쓰는 쪽의 일반 CSS가 항상 이깁니다.
- **토큰은 CSS 변수 한 파일.** 값은 `tokens.css` 한 곳에만 있고, 나머지는 `var(--mg-…)`로 참조합니다.
- **rem 단위.** 사용자가 브라우저 글자 크기를 키우면 함께 커집니다.
- **Next App Router 대응.** 상태가 있는 부품(Tabs)은 빌드 후에도 `"use client"`가 남아 있어 서버 컴포넌트에서 바로 쓸 수 있습니다(빌드 때 자동 검사). 나머지 부품은 hook이 없거나 `useId`만 써서 서버 컴포넌트로 그대로 그려집니다.
- **접근성 기본값.** 실제 `button`·`a`·`table`·`label` 요소를 쓰고, 탭은 WAI-ARIA 패턴을 라이브러리 없이 직접 구현했습니다. 누를 수 있는 것은 44px 이상, 키보드 포커스에만 외곽선이 보입니다. 모든 부품을 키보드 테스트와 axe 검사로 확인합니다.

## 사용법 (배포 후)

```bash
pnpm add malgeum-ui
```

### 1. CSS 불러오기

앱 진입점(Next라면 `app/layout.tsx`)에서 한 번만 불러옵니다. 토큰까지 모두 들어 있습니다.

```ts
import 'malgeum-ui/styles.css';
```

토큰(CSS 변수)만 필요하면 `malgeum-ui/tokens.css`를 대신 불러올 수 있습니다.

### 2. 글꼴 불러오기

글꼴 파일은 패키지에 들어 있지 않습니다(한글 글꼴은 용량이 커서). 토큰의 글꼴 목록은 `"Noto Sans KR", -apple-system, BlinkMacSystemFont, "Apple SD Gothic Neo", "Malgun Gothic", sans-serif`이므로, Noto Sans KR을 불러오지 않으면 시스템 글꼴로 보입니다.

```html
<!-- 일반 HTML / Vite -->
<link
  rel="stylesheet"
  href="https://fonts.googleapis.com/css2?family=Noto+Sans+KR:wght@400;600;700&display=swap"
/>
```

Next의 `next/font`는 글꼴 이름을 바꿔 붙입니다. 그래서 `variable`로 CSS 변수를 만들고, 그 변수로 `--mg-font-sans` 토큰을 덮어씁니다.

```tsx
// Next (app/layout.tsx)
import { Noto_Sans_KR } from 'next/font/google';
import 'malgeum-ui/styles.css';
import './globals.css';

const noto = Noto_Sans_KR({
  weight: ['400', '600', '700'],
  subsets: ['latin'],
  variable: '--font-noto',
});

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ko" className={noto.variable}>
      <body>{children}</body>
    </html>
  );
}
```

```css
/* app/globals.css */
:root {
  --mg-font-sans: var(--font-noto), 'Apple SD Gothic Neo', 'Malgun Gothic', sans-serif;
}
```

### 3. 부품 쓰기

```tsx
import { Button, Callout, Chip, Input, Tab, TabList, TabPanel, Table, Tabs } from 'malgeum-ui';

<Button>저장하기</Button>
<Button variant="secondary" href="/guide">안내 보기</Button>

<Input label="이메일" description="로그인할 때 쓰는 주소예요." error={emailError} />

<Tabs defaultValue="summary">
  <TabList aria-label="상품 정보">
    <Tab value="summary">요약</Tab>
    <Tab value="risk">위험</Tab>
  </TabList>
  <TabPanel value="summary">…</TabPanel>
  <TabPanel value="risk">…</TabPanel>
</Tabs>

<Chip variant="danger">손실 위험</Chip>

<Table
  caption="조기상환 일정"
  rowHeader
  columns={[
    { key: 'round', header: '회차' },
    { key: 'barrier', header: '상환 기준(%)', numeric: true },
  ]}
  rows={[{ round: '1차', barrier: 90 }]}
/>

<Callout variant="primary" title="알아 두면 좋아요">평가일이 휴일이면 다음 영업일에 평가해요.</Callout>
```

| 부품    | 요점                                                                                                    |
| ------- | ------------------------------------------------------------------------------------------------------- |
| Button  | `<button type="button">`, `href`가 있으면 `<a>`. `primary`·`secondary`, 링크 비활성은 `aria-disabled`   |
| Input   | 라벨 필수(`hideLabel`로 숨김 가능). 도움말·오류가 `aria-describedby`로, 오류면 `aria-invalid`           |
| Tabs    | ←/→(돌아감)·Home/End, 방향키로 옮기면 바로 선택, 로빙 tabindex. 제어(`value`)·비제어(`defaultValue`)    |
| Chip    | 누를 수 없는 이름표(`<span>`). `neutral`·`primary`·`positive`·`danger`                                  |
| Table   | 캡션 필수(`hideCaption`), `th scope`, 숫자 열(`numeric`), 좁은 화면에서 키보드로도 가로 스크롤되는 상자 |
| Callout | `neutral`·`primary`·`positive`·`danger`, 제목 선택. 나중에 나타나는 안내는 `live` → `role="status"`     |

모든 상태(기본·hover·focus·비활성·오류)는 문서 사이트(Storybook)의 **부품** 페이지에서 볼 수 있습니다.

### 4. Tailwind CSS v4를 쓰는 프로젝트

토큰을 Tailwind 클래스로도 쓰고 싶다면 테마 파일을 함께 불러옵니다. 클래스 이름에 `mg-`가 들어가서 쓰는 쪽의 색 이름(`primary` 등)과 겹치지 않습니다.

```css
/* app/globals.css */
@import 'tailwindcss';
@import 'malgeum-ui/styles.css';
@import 'malgeum-ui/theme.css';
```

```tsx
<p className="bg-mg-primary-weak text-mg-primary text-mg-caption rounded-mg-sm px-2.5">강조</p>
```

| 종류   | 클래스 예                                              |
| ------ | ------------------------------------------------------ |
| 색     | `bg-mg-surface`, `text-mg-ink`, `border-mg-line-field` |
| 글자   | `text-mg-body`, `text-mg-title` (크기·줄 높이·굵기)    |
| 모서리 | `rounded-mg-sm`, `rounded-mg-md`, `rounded-mg-lg`      |
| 글꼴   | `font-mg-sans`                                         |

간격(4px 단위)과 굵기(400·600·700)는 Tailwind 기본값과 같아서 따로 넣지 않았습니다(`p-4` = 16px, `font-semibold` = 600).

### 토큰 덮어쓰기

```css
:root {
  --mg-color-primary: #1d4ed8;
}
```

## 토큰

전체 값과 색 대비는 문서 사이트(Storybook)의 **토큰** 페이지에서 볼 수 있습니다.

| 종류   | CSS 변수                                                                                                                                                                    |
| ------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 색     | `--mg-color-{bg, ink, text, sub, line, line-strong, line-field, surface, neutral-weak, primary, primary-hover, primary-weak, positive, positive-weak, danger, danger-weak}` |
| 글자   | `--mg-text-{display, title, emphasis, body, small, caption, eyebrow}` (+ `--line-height`, `--font-weight`)                                                                  |
| 글꼴   | `--mg-font-sans`, `--mg-font-weight-{regular, semibold, bold}`                                                                                                              |
| 간격   | `--mg-spacing` (4px), `--mg-spacing-{1, 2, 3, 4, 6, 8, 12}`                                                                                                                 |
| 모서리 | `--mg-radius-{sm, md, lg}` (6 · 10 · 14px)                                                                                                                                  |

글자 색 조합은 모두 4.5:1 이상, 입력창 경계와 포커스 표시는 3:1 이상입니다(테스트로 검사).

## 개발 환경

| 항목        | 버전·도구                                                                                      |
| ----------- | ---------------------------------------------------------------------------------------------- |
| Node        | 26.15.0 (`.nvmrc`). pnpm의 `devEngines.runtime`이 저장소 안에서 이 버전을 자동으로 받아 씁니다 |
| 패키지 관리 | pnpm 12 (`packageManager`로 고정), 워크스페이스                                                |
| 언어        | React 19, TypeScript **6.0.3**                                                                 |
| 스타일      | Tailwind CSS v4 (접두사 `mg`, Preflight 미포함)                                                |
| 빌드        | Vite 8 라이브러리 모드(JS, 파일 단위 출력) + Tailwind CLI(CSS) + tsc(.d.ts)                    |
| 문서        | Storybook 11 (+ a11y 애드온, pseudo-states 애드온)                                             |
| 테스트      | Vitest + jsdom, Testing Library(user-event), axe-core                                          |
| 린트·포맷   | ESLint 10 (typescript-eslint), Prettier                                                        |

- **TypeScript를 7.x가 아닌 6.0.3으로 둔 이유:** typescript-eslint가 아직 TypeScript 6.0까지만 지원합니다. 도구가 7.x를 지원하면 올립니다.
- 이 폴더에서는 `npm` 대신 `pnpm`을 쓰세요. `devEngines` 설정 때문에 시스템 Node 버전이 다르면 `npm` 명령이 멈춥니다.

```bash
pnpm install
pnpm dev:docs     # Storybook (http://localhost:6006)
pnpm test         # 토큰 값·대비, 부품 키보드·axe 테스트
pnpm build        # packages/ui/dist 생성 + 빌드 결과 검사
pnpm lint
pnpm typecheck
pnpm format       # Prettier
```

### 폴더

```
packages/ui/            npm에 malgeum-ui로 배포
  src/components/       부품 (부품마다 폴더: 컴포넌트, index, 테스트)
  src/tokens/           tokens.css (값은 여기에만), 대비 계산, 토큰 테스트
  src/test/             테스트 준비, axe 도우미 (배포 안 됨)
  src/styles.css        배포 CSS 원본 (→ dist/styles.css)
  src/theme.css         Tailwind 쓰는 쪽용 테마 (→ dist/theme.css)
  scripts/check-dist.ts 빌드 결과 검사 ("use client" 보존, 접두사, Preflight 없음)
apps/docs/              Storybook
  src/tokens/           토큰 페이지
  src/components/       부품 스토리 (`from 'malgeum-ui'`가 빌드 없이 packages/ui/src를 읽음)
.github/workflows/      CI
```

## 라이선스

[MIT](./LICENSE)
