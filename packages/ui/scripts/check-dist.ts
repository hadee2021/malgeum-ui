// 빌드 결과 검사. 하나라도 어긋나면 종료 코드 1.
// 1) 소스 맨 위에 "use client"가 있는 파일은 dist의 같은 파일에도 맨 위에 남아 있어야 한다. (명세 6장 6)
// 2) dist/styles.css에 Preflight(전역 리셋)가 없어야 하고, 모든 클래스는 mg: 접두사여야 한다. (명세 6장 1·2)
// 3) 배포 파일이 모두 있어야 한다(README·LICENSE 포함).
// 4) .js.map마다 원본 코드(sourcesContent)가 들어 있고, .d.ts.map은 없어야 한다.
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url));
const srcDir = join(root, 'src');
const distDir = join(root, 'dist');
const errors: string[] = [];

function walk(dir: string): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((e) =>
    e.isDirectory() ? walk(join(dir, e.name)) : [join(dir, e.name)],
  );
}

/** 주석과 빈 줄을 건너뛴 첫 문장이 "use client" 지시문인가 */
function startsWithUseClient(code: string): boolean {
  const body = code.replace(/^(\s|\/\/[^\n]*\n|\/\*[\s\S]*?\*\/)*/, '');
  return /^(['"])use client\1;?/.test(body);
}

// 1) "use client"
const isSource = (f: string) => /\.(ts|tsx)$/.test(f) && !/\.(test|stories)\.tsx?$/.test(f);
const clientFiles = walk(srcDir)
  .filter(isSource)
  .filter((f) => startsWithUseClient(readFileSync(f, 'utf8')));

for (const f of clientFiles) {
  const rel = relative(srcDir, f)
    .replaceAll('\\', '/')
    .replace(/\.tsx?$/, '.js');
  const out = join(distDir, rel);
  if (!existsSync(out)) errors.push(`[use client] 빌드 파일 없음: dist/${rel}`);
  else if (!startsWithUseClient(readFileSync(out, 'utf8')))
    errors.push(`[use client] 지시문이 사라짐: dist/${rel}`);
}

// 2) styles.css
const css = readFileSync(join(distDir, 'styles.css'), 'utf8');
const withoutProps = css.replace(/@layer properties\s*\{[\s\S]*?\n\}/g, '');
const globalSelector =
  /(^|[},]\s*)(html|body|\*|::?before|::?after|button|input|a|h[1-6]|p|ul|ol|img|table)\s*[,{]/m;
if (globalSelector.test(withoutProps)) {
  errors.push(`[styles.css] 요소 전체에 거는 규칙(Preflight 같은)이 들어 있음`);
}
for (const m of css.matchAll(/(^|[\s,{}])\.((?:\\.|[\w-])+)/gm)) {
  const cls = m[2]!;
  if (!cls.startsWith('mg\\:')) errors.push(`[styles.css] 접두사 없는 클래스: .${cls}`);
}

// 3) 배포 파일
for (const f of ['index.js', 'index.d.ts', 'styles.css', 'tokens.css', 'theme.css']) {
  if (!existsSync(join(distDir, f))) errors.push(`[dist] 파일 없음: ${f}`);
}
for (const f of ['README.md', 'LICENSE']) {
  if (!existsSync(join(root, f))) errors.push(`[패키지] 파일 없음: ${f} (copy-meta.ts)`);
}

// 4) 소스맵 (명세 6-1): src는 배포하지 않으므로 .js.map 안에 원본 코드가 모두 들어 있어야 하고,
//    src를 가리키기만 하는 .d.ts.map은 없어야 한다.
const distFiles = walk(distDir);
const jsMaps = distFiles.filter((f) => f.endsWith('.js.map'));
// 다시 내보내기만 하는 파일(index.js)은 맵이 없다. JS가 가리키는 맵만 있으면 된다.
for (const f of distFiles.filter((f) => f.endsWith('.js'))) {
  const ref = /\/\/# sourceMappingURL=(\S+)\s*$/.exec(readFileSync(f, 'utf8'));
  if (ref && !existsSync(join(f, '..', ref[1]!)))
    errors.push(`[소스맵] 가리키는 맵 없음: ${relative(distDir, f)}`);
}
if (jsMaps.length === 0) errors.push('[소스맵] .js.map이 하나도 없음');
for (const f of jsMaps) {
  const map = JSON.parse(readFileSync(f, 'utf8')) as {
    sources: string[];
    sourcesContent?: (string | null)[];
  };
  const content = map.sourcesContent ?? [];
  if (content.length !== map.sources.length || content.some((c) => typeof c !== 'string')) {
    errors.push(`[소스맵] 원본 코드(sourcesContent) 빠짐: ${relative(distDir, f)}`);
  }
}
for (const f of distFiles.filter((f) => f.endsWith('.d.ts.map'))) {
  errors.push(`[소스맵] 배포하지 않는 src를 가리키는 타입 맵: ${relative(distDir, f)}`);
}

if (errors.length) {
  console.error(`빌드 검사 실패 (${errors.length}건)\n- ${errors.join('\n- ')}`);
  process.exit(1);
}
console.log(
  `빌드 검사 통과: "use client" 파일 ${clientFiles.length}개 보존, styles.css 접두사·Preflight 없음, ` +
    `배포 파일 5개 + README·LICENSE, 소스맵 ${jsMaps.length}개 모두 원본 포함`,
);
