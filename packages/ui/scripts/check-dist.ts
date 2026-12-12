// 빌드 결과 검사. 하나라도 어긋나면 종료 코드 1.
// 1) 소스 맨 위에 "use client"가 있는 파일은 dist의 같은 파일에도 맨 위에 남아 있어야 한다. (명세 6장 6)
// 2) dist/styles.css에 Preflight(전역 리셋)가 없어야 하고, 모든 클래스는 mg: 접두사여야 한다. (명세 6장 1·2)
// 3) 배포 파일이 모두 있어야 한다.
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

if (errors.length) {
  console.error(`빌드 검사 실패 (${errors.length}건)\n- ${errors.join('\n- ')}`);
  process.exit(1);
}
console.log(
  `빌드 검사 통과: "use client" 파일 ${clientFiles.length}개 보존, styles.css 접두사·Preflight 없음, 배포 파일 5개`,
);
