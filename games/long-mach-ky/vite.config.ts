import { defineConfig } from 'vitest/config';
import { artPlugin } from './tools/art-plugin.mjs';
export default defineConfig({
  base: './',
  plugins: [artPlugin()],
  build: { target: 'es2022', chunkSizeWarningLimit: 900 },
  test: { include: ['tests/unit/**/*.test.ts'] },
});
