// tokens.css와 theme.css는 컴파일하지 않고 그대로 dist에 둔다.
// - tokens.css: 토큰만 따로 쓰고 싶은 사람용 (styles.css에는 이미 포함됨)
// - theme.css: 쓰는 쪽 Tailwind가 읽는 @theme 원본
import { copyFileSync, mkdirSync } from 'node:fs';

const src = new URL('../src/', import.meta.url);
const dist = new URL('../dist/', import.meta.url);

mkdirSync(dist, { recursive: true });
copyFileSync(new URL('tokens/tokens.css', src), new URL('tokens.css', dist));
copyFileSync(new URL('theme.css', src), new URL('theme.css', dist));
