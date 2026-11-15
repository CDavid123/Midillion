import {defineConfig} from 'vitest/config';

// Vite compiles TypeScript and JSX by itself, so no React plugin is needed.
export default defineConfig({
  base: './',
  build: {outDir: 'dist', emptyOutDir: true},
  test: {include: ['src/**/*.test.{ts,tsx}']},
});
