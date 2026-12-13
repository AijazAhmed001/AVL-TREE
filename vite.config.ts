import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';
export default defineConfig(({ command }) => ({
  plugins: [react()],
  build: {
    sourcemap: false,
    minify: 'esbuild',
  },
  esbuild: command === 'build' ? { drop: ['console', 'debugger'] } : undefined,
  test: { environment: 'jsdom' },
}));
