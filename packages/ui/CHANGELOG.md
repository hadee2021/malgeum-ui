# malgeum-ui

## 0.2.0

### Minor Changes

- 7aaab36: 부품 2개 추가: `Slider`, `SegmentedControl`. 새 토큰은 없고 기존 부품 6개는 그대로입니다.

  - `Slider`: 실제 `<input type="range">`(키보드는 브라우저 기본 동작). 라벨(필수, `hideLabel`)과 현재 값이 한 줄, 그 아래 슬라이더와 도움말(`description`, `aria-describedby`). `formatValue`가 화면의 값과 `aria-valuetext`에 쓰이고 `showValue={false}`로 값을 숨길 수 있음. `onChange`는 숫자를 받음. 누르는 영역 높이 44px, 채워진 막대와 손잡이가 Chrome·Firefox·Safari에서 같은 모양, 키보드 포커스는 손잡이에 표시. `"use client"`
  - `SegmentedControl`: 하나만 고르는 버튼 묶음(WAI-ARIA 라디오 그룹 패턴). 묶음 이름(`label`) 필수(`hideLabel`), `options`(`{ value, label, disabled? }[]`), 제어(`value`)·비제어(`defaultValue`), `onChange`는 문자열을 받음. ←/→/↑/↓로 옮기면 바로 선택(끝에서 돌아감), Space, 로빙 tabindex, 비활성 보기(`aria-disabled`)는 건너뜀. 보기가 많으면 다음 줄로 넘어감. `"use client"`

## 0.1.1

### Patch Changes

- 6ef97d2: 패키지 홈페이지를 문서 사이트(https://malgeum-ui.pages.dev)로 바꾸고, README의 기여 방법을 정리(버그 제보·제안은 Issues, 외부 PR은 받지 않음)

## 0.1.0

### Minor Changes

- 79599e2: 첫 공개 버전. 디자인 토큰, 배포 CSS, 부품 6개.

  - 디자인 토큰 `tokens.css`: 색 16개, 글자 7단계, 간격 7단계, 모서리 3개 (CSS 변수 `--mg-*`, rem 단위)
  - 배포 CSS `styles.css`: 토큰 포함, 클래스 접두사 `mg:`, Preflight 미포함, cascade layer 유지
  - Tailwind CSS v4 프로젝트용 테마 `theme.css` (`bg-mg-primary`, `text-mg-body`, `rounded-mg-md` 등)
  - ESM 빌드(파일 단위 출력)와 타입 선언. `"use client"` 지시문 보존을 빌드 때 검사
  - 소스맵에 원본 코드 포함(`sourcesContent`). `src`는 배포하지 않음
  - 부품 6개 (모두 키보드 테스트·axe 검사, 문서 사이트에 모든 상태)
    - `Button`: `<button type="button">` / `href`가 있으면 `<a>`. `primary`·`secondary`, 비활성(링크는 `aria-disabled`)
    - `Input`: 라벨 필수(`hideLabel`), 도움말·오류를 `aria-describedby`로 연결, 오류면 `aria-invalid`
    - `Tabs` (`Tabs`·`TabList`·`Tab`·`TabPanel`): WAI-ARIA 탭 패턴, ←/→·Home/End, 자동 활성화, 로빙 tabindex, `"use client"`. 선택돼 굵어져도 옆 탭이 밀리지 않음
    - `Chip`: 누를 수 없는 이름표, 4종
    - `Table`: 캡션(숨김 가능), `th scope`, 행 머리, 숫자 열, 키보드로 스크롤되는 가로 스크롤 상자
    - `Callout`: 4종, 제목, `live` → `role="status"`
