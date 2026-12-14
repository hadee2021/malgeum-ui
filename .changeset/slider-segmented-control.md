---
'malgeum-ui': minor
---

부품 2개 추가: `Slider`, `SegmentedControl`. 새 토큰은 없고 기존 부품 6개는 그대로입니다.

- `Slider`: 실제 `<input type="range">`(키보드는 브라우저 기본 동작). 라벨(필수, `hideLabel`)과 현재 값이 한 줄, 그 아래 슬라이더와 도움말(`description`, `aria-describedby`). `formatValue`가 화면의 값과 `aria-valuetext`에 쓰이고 `showValue={false}`로 값을 숨길 수 있음. `onChange`는 숫자를 받음. 누르는 영역 높이 44px, 채워진 막대와 손잡이가 Chrome·Firefox·Safari에서 같은 모양, 키보드 포커스는 손잡이에 표시. `"use client"`
- `SegmentedControl`: 하나만 고르는 버튼 묶음(WAI-ARIA 라디오 그룹 패턴). 묶음 이름(`label`) 필수(`hideLabel`), `options`(`{ value, label, disabled? }[]`), 제어(`value`)·비제어(`defaultValue`), `onChange`는 문자열을 받음. ←/→/↑/↓로 옮기면 바로 선택(끝에서 돌아감), Space, 로빙 tabindex, 비활성 보기(`aria-disabled`)는 건너뜀. 보기가 많으면 다음 줄로 넘어감. `"use client"`
