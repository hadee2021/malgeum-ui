import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// JS 빌드 (Vite 라이브러리 모드). CSS는 Tailwind CLI가 따로 만든다(scripts/build-css.ts).
// 파일 단위 출력(preserveModules)으로 각 부품 파일 맨 위의 "use client"를 보존한다.
export default defineConfig({
  plugins: [react()],
  build: {
    outDir: 'dist',
    emptyOutDir: false,
    sourcemap: true,
    minify: false,
    lib: {
      entry: 'src/index.ts',
      formats: ['es'],
    },
    rolldownOptions: {
      external: [/^react($|\/)/, /^react-dom($|\/)/],
      output: {
        preserveModules: true,
        preserveModulesRoot: 'src',
        entryFileNames: '[name].js',
      },
    },
  },
});
