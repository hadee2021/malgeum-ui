# malgeum-ui

## Unreleased

> 초안. 0.1.0 배포 때 Changesets가 만드는 항목으로 정리한다.

### 추가

- 디자인 토큰 `tokens.css`: 색 16개, 글자 7단계, 간격 7단계, 모서리 3개 (CSS 변수 `--mg-*`, rem 단위)
- 배포 CSS `styles.css`: 토큰 포함, 클래스 접두사 `mg:`, Preflight 미포함, cascade layer 유지
- Tailwind CSS v4 프로젝트용 테마 `theme.css` (`bg-mg-primary`, `text-mg-body`, `rounded-mg-md` 등)
- ESM 빌드(파일 단위 출력)와 타입 선언. `"use client"` 지시문 보존을 빌드 때 검사
- Storybook 토큰 페이지 (색 대비 수치 포함)
