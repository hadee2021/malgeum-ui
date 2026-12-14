# malgeum-ui

[![npm](https://img.shields.io/npm/v/malgeum-ui)](https://www.npmjs.com/package/malgeum-ui)
[![CI](https://github.com/hadee2021/malgeum-ui/actions/workflows/ci.yml/badge.svg)](https://github.com/hadee2021/malgeum-ui/actions/workflows/ci.yml)
[![license](https://img.shields.io/npm/l/malgeum-ui)](https://github.com/hadee2021/malgeum-ui/blob/main/LICENSE)

흰 바탕과 차분한 파랑의 범용 React 디자인 시스템. Tailwind CSS v4로 만들고, 컴파일된 CSS와 컴포넌트를 함께 배포합니다. 접근성(WCAG 2.x)을 기본값으로 둡니다.

**문서 사이트(Storybook): https://malgeum-ui.pages.dev** — 토큰 값과 색 대비, 부품의 모든 상태를 볼 수 있습니다.

> `0.x` 버전입니다. 부품 8개(Button, Input, Slider, SegmentedControl, Tabs, Chip, Table, Callout)가 있고, `1.0` 전까지는 API가 바뀔 수 있습니다. 바뀐 점은 [CHANGELOG](https://github.com/hadee2021/malgeum-ui/blob/main/packages/ui/CHANGELOG.md)에 적습니다.

## 특징

- **CSS 한 줄이면 끝.** 쓰는 쪽에 Tailwind 설정을 요구하지 않습니다.
- **쓰는 쪽 페이지를 건드리지 않음.** 기본 리셋(Preflight)을 넣지 않고, 모든 클래스에 `mg:` 접두사가 붙습니다.
- **덮어쓰기 쉬움.** 모든 규칙이 CSS cascade layer(`theme`, `utilities`) 안에 있어서, 쓰는 쪽의 일반 CSS가 항상 이깁니다.
- **토큰은 CSS 변수 한 파일.** 값은 `tokens.css` 한 곳에만 있고, 나머지는 `var(--mg-…)`로 참조합니다.
- **rem 단위.** 사용자가 브라우저 글자 크기를 키우면 함께 커집니다.
- **Next App Router 대응.** 상태가 있는 부품(Tabs, Slider, SegmentedControl)에는 빌드 후에도 `"use client"`가 남아 있어 서버 컴포넌트에서 바로 쓸 수 있습니다.
- **ESM + 타입 선언.** 소스맵에 원본 코드가 들어 있어 디버거에서 부품 코드를 그대로 볼 수 있습니다.

## 설치

```bash
npm i malgeum-ui
# 또는
pnpm add malgeum-ui
```

React 18 또는 19가 필요합니다(`react`, `react-dom`은 peer dependency). 패키지는 ESM만 제공합니다.

## 사용법

할 일은 세 가지입니다: **CSS 한 번 불러오기 → 글꼴 불러오기(선택) → 부품 쓰기.**

### 일반 React (Vite 등)

```tsx
// src/main.tsx
import { createRoot } from 'react-dom/client';
import 'malgeum-ui/styles.css'; // 토큰까지 모두 들어 있음. 앱에서 한 번만
import App from './App';

createRoot(document.getElementById('root')!).render(<App />);
```

```html
<!-- index.html의 <head>: Noto Sans KR 불러오기 -->
<link rel="preconnect" href="https://fonts.googleapis.com" />
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
<link
  rel="stylesheet"
  href="https://fonts.googleapis.com/css2?family=Noto+Sans+KR:wght@400;600;700&display=swap"
/>
```

```tsx
// src/App.tsx
import { Button, Callout } from 'malgeum-ui';

export default function App() {
  return (
    <main>
      <Callout variant="primary" title="알아 두면 좋아요">
        평가일이 휴일이면 다음 영업일에 평가해요.
      </Callout>
      <Button onClick={() => alert('저장했어요')}>저장하기</Button>
    </main>
  );
}
```

### Next (App Router)

`next/font`는 글꼴 이름을 바꿔 붙이므로, `variable`로 CSS 변수를 만들고 그 변수로 `--mg-font-sans` 토큰을 덮어씁니다.

```tsx
// app/layout.tsx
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

서버 컴포넌트 페이지에서 그대로 씁니다. `"use client"`를 따로 붙일 필요가 없습니다.

```tsx
// app/page.tsx (서버 컴포넌트)
import { Tab, TabList, TabPanel, Tabs } from 'malgeum-ui';

export default function Page() {
  return (
    <Tabs defaultValue="summary">
      <TabList aria-label="상품 정보">
        <Tab value="summary">요약</Tab>
        <Tab value="risk">위험</Tab>
      </TabList>
      <TabPanel value="summary">요약 내용</TabPanel>
      <TabPanel value="risk">위험 내용</TabPanel>
    </Tabs>
  );
}
```

### Tailwind CSS v4를 쓰는 프로젝트

부품은 위와 똑같이 쓰고, 토큰을 Tailwind 클래스로도 쓰고 싶으면 테마 파일을 함께 불러옵니다. 클래스 이름에 `mg-`가 들어가서 쓰는 쪽의 색 이름(`primary` 등)과 겹치지 않습니다.

```css
/* app/globals.css 또는 src/index.css */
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

### 글꼴

글꼴 파일은 패키지에 들어 있지 않습니다(한글 글꼴은 용량이 커서). 토큰의 글꼴 목록은 `"Noto Sans KR", -apple-system, BlinkMacSystemFont, "Apple SD Gothic Neo", "Malgun Gothic", sans-serif`이므로, Noto Sans KR을 불러오지 않으면 시스템 글꼴로 보입니다. 불러오는 방법은 위의 일반 React(`<link>`)와 Next(`next/font`) 예를 보세요.

## 부품

```tsx
import {
  Button,
  Callout,
  Chip,
  Input,
  SegmentedControl,
  Slider,
  Tab,
  TabList,
  TabPanel,
  Table,
  Tabs,
} from 'malgeum-ui';

<Button>저장하기</Button>
<Button variant="secondary" href="/guide">안내 보기</Button>

<Input label="이메일" description="로그인할 때 쓰는 주소예요." error={emailError} />

<Slider
  label="1차 평가일 수준"
  min={30}
  max={130}
  value={level}
  onChange={setLevel} // 숫자를 받음
  formatValue={(v) => `${v}%`}
  description="30%에서 130%까지 고를 수 있어요."
/>

<SegmentedControl
  label="기간"
  options={[
    { value: 'week', label: '1주' },
    { value: 'month', label: '1개월' },
    { value: 'year', label: '1년', disabled: true },
  ]}
  value={period}
  onChange={setPeriod}
/>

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

| 부품             | 요점                                                                                                                        |
| ---------------- | --------------------------------------------------------------------------------------------------------------------------- |
| Button           | `<button type="button">`, `href`가 있으면 `<a>`. `primary`·`secondary`, 링크 비활성은 `aria-disabled`                       |
| Input            | 라벨 필수(`hideLabel`로 숨김 가능). 도움말·오류가 `aria-describedby`로, 오류면 `aria-invalid`                               |
| Slider           | 실제 `<input type="range">`(키보드는 브라우저 기본). 라벨 필수, `formatValue` → 화면 값·`aria-valuetext`, `onChange`는 숫자 |
| SegmentedControl | 하나만 고르는 버튼 묶음(`radiogroup`). 방향키로 옮기면 바로 선택, 로빙 tabindex, 비활성 보기는 건너뜀. 이름(`label`) 필수   |
| Tabs             | ←/→(돌아감)·Home/End, 방향키로 옮기면 바로 선택, 로빙 tabindex. 제어(`value`)·비제어(`defaultValue`)                        |
| Chip             | 누를 수 없는 이름표(`<span>`). `neutral`·`primary`·`positive`·`danger`                                                      |
| Table            | 캡션 필수(`hideCaption`), `th scope`, 숫자 열(`numeric`), 좁은 화면에서 키보드로도 가로 스크롤되는 상자                     |
| Callout          | `neutral`·`primary`·`positive`·`danger`, 제목 선택. 나중에 나타나는 안내는 `live` → `role="status"`                         |

모든 상태(기본·hover·focus·비활성·오류)는 [문서 사이트](https://malgeum-ui.pages.dev)의 **부품** 페이지에서 볼 수 있습니다.

## 토큰

| 종류   | CSS 변수                                                                                                                                                                    |
| ------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 색     | `--mg-color-{bg, ink, text, sub, line, line-strong, line-field, surface, neutral-weak, primary, primary-hover, primary-weak, positive, positive-weak, danger, danger-weak}` |
| 글자   | `--mg-text-{display, title, emphasis, body, small, caption, eyebrow}` (+ `--line-height`, `--font-weight`)                                                                  |
| 글꼴   | `--mg-font-sans`, `--mg-font-weight-{regular, semibold, bold}`                                                                                                              |
| 간격   | `--mg-spacing` (4px), `--mg-spacing-{1, 2, 3, 4, 6, 8, 12}`                                                                                                                 |
| 모서리 | `--mg-radius-{sm, md, lg}` (6 · 10 · 14px)                                                                                                                                  |

토큰만 필요하면 `malgeum-ui/styles.css` 대신 `malgeum-ui/tokens.css`를 불러옵니다. 값을 바꾸려면 변수를 덮어씁니다.

```css
:root {
  --mg-color-primary: #1d4ed8;
}
```

색을 바꿀 때는 대비를 직접 확인하세요. 기본값은 아래 접근성 기준을 지키도록 맞춰 두었습니다.

## 접근성 원칙

1. **실제 요소를 씁니다.** 버튼은 `<button>`, 링크는 `<a>`, 표는 `<table>`, 라벨은 `<label>`입니다. `div`에 역할을 덧붙여 흉내 내지 않습니다.
2. **키보드만으로 전부 조작할 수 있습니다.** 탭은 [WAI-ARIA 탭 패턴](https://www.w3.org/WAI/ARIA/apg/patterns/tabs/)(←/→·Home/End, 로빙 tabindex)을, 하나만 고르는 버튼 묶음은 [라디오 그룹 패턴](https://www.w3.org/WAI/ARIA/apg/patterns/radio/)을 라이브러리 없이 구현했고, 슬라이더는 실제 `<input type="range">`라 브라우저의 키보드 동작을 그대로 씁니다. 가로로 넘치는 표도 키보드로 스크롤됩니다.
3. **포커스가 보입니다.** 키보드로 옮겨 왔을 때(`:focus-visible`) 3:1 이상 대비의 외곽선이 나타납니다.
4. **색 대비.** 글자는 배경과 4.5:1 이상, 입력창 경계와 포커스 표시는 3:1 이상(WCAG 1.4.3, 1.4.11). 토큰 테스트가 모든 조합을 계산해 확인합니다.
5. **누르기 쉬운 크기.** 누를 수 있는 것은 44×44px 이상입니다.
6. **이름과 설명이 연결됩니다.** 입력창·슬라이더의 라벨과 도움말·오류, 버튼 묶음의 이름, 표의 캡션, 탭과 패널이 ARIA 속성으로 이어져 스크린 리더가 함께 읽습니다. 오류는 색만이 아니라 글자로도 알립니다.
7. **검사합니다.** 모든 부품에 키보드 테스트와 axe 검사가 있고, 문서 사이트에서도 a11y 애드온으로 실제 브라우저의 대비를 확인합니다.

문제를 찾으면 [이슈](https://github.com/hadee2021/malgeum-ui/issues)로 알려 주세요. 접근성 문제는 버그로 다룹니다.

## 기여 방법

**버그 제보와 제안은 [Issues](https://github.com/hadee2021/malgeum-ui/issues)로 받고, 외부 PR은 받지 않습니다.** 재현 방법(코드나 화면), 브라우저와 React 버전을 적어 주시면 빨리 볼 수 있습니다. 접근성 문제도 버그로 다룹니다.

아래는 저장소 안에서 작업할 때의 안내입니다.

### 개발 환경

| 항목        | 버전·도구                                                                                      |
| ----------- | ---------------------------------------------------------------------------------------------- |
| Node        | 26.15.0 (`.nvmrc`). pnpm의 `devEngines.runtime`이 저장소 안에서 이 버전을 자동으로 받아 씁니다 |
| 패키지 관리 | pnpm 12 (`packageManager`로 고정), 워크스페이스                                                |
| 언어        | React 19, TypeScript **6.0.3**                                                                 |
| 스타일      | Tailwind CSS v4 (접두사 `mg`, Preflight 미포함)                                                |
| 빌드        | Vite 8 라이브러리 모드(JS, 파일 단위 출력) + Tailwind CLI(CSS) + tsc(.d.ts)                    |
| 문서        | Storybook 11 (+ a11y 애드온, pseudo-states 애드온), Cloudflare Pages                           |
| 테스트      | Vitest + jsdom, Testing Library(user-event), axe-core                                          |
| 린트·포맷   | ESLint 10 (typescript-eslint), Prettier                                                        |
| 배포        | Changesets + GitHub Actions, npm 신뢰 배포(OIDC, 출처 증명 포함)                               |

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

### 변경할 때

1. 부품을 바꾸면 스토리(모든 상태)와 테스트(키보드 + axe)도 함께 바꿉니다. Slider의 키 입력(방향키·PageUp/PageDown·Home/End)은 브라우저 기본 동작이라 jsdom 테스트로는 볼 수 없으므로, 배포 전에 실제 브라우저에서 수동으로 확인합니다.
2. 사용하는 쪽에 영향이 있는 변경이면 `pnpm changeset`으로 변경 기록을 남깁니다(고친 것은 patch, 추가는 minor).
3. `pnpm typecheck && pnpm lint && pnpm test && pnpm build`가 통과해야 합니다(CI가 같은 검사를 합니다).

### 배포 흐름

changeset이 담긴 PR이 `main`에 합쳐지면 GitHub Actions가 "Version Packages" PR을 엽니다(버전과 CHANGELOG 갱신). 그 PR을 합치면 Actions가 테스트·빌드한 뒤 npm에 배포(토큰 없이 OIDC, 출처 증명 포함)하고, GitHub Release를 만들고, 문서 사이트를 다시 올립니다.

### 폴더

```
packages/ui/            npm에 malgeum-ui로 배포
  src/components/       부품 (부품마다 폴더: 컴포넌트, index, 테스트)
  src/tokens/           tokens.css (값은 여기에만), 대비 계산, 토큰 테스트
  src/test/             테스트 준비, axe 도우미 (배포 안 됨)
  src/styles.css        배포 CSS 원본 (→ dist/styles.css)
  src/theme.css         Tailwind 쓰는 쪽용 테마 (→ dist/theme.css)
  scripts/check-dist.ts 빌드 결과 검사 ("use client" 보존, 접두사, Preflight 없음, 소스맵)
apps/docs/              Storybook (문서 사이트)
  src/tokens/           토큰 페이지
  src/components/       부품 스토리 (`from 'malgeum-ui'`가 빌드 없이 packages/ui/src를 읽음)
.changeset/             변경 기록 대기열 (Changesets)
.github/workflows/      ci.yml(검사), release.yml(npm 배포), docs.yml(문서 사이트 배포)
```

## 라이선스

[MIT](https://github.com/hadee2021/malgeum-ui/blob/main/LICENSE)
