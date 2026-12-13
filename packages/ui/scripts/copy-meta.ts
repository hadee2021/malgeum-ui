// 저장소 루트의 README.md와 LICENSE를 패키지 폴더로 복사한다(npm 패키지 페이지와 tarball에 들어가도록).
// 원본은 루트 한 곳에만 둔다. 복사본은 .gitignore에 있다.
import { copyFileSync } from 'node:fs';

const repoRoot = new URL('../../../', import.meta.url);
const pkgRoot = new URL('../', import.meta.url);

for (const f of ['README.md', 'LICENSE']) {
  copyFileSync(new URL(f, repoRoot), new URL(f, pkgRoot));
}
