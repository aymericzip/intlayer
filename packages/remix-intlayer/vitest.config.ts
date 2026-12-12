import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vitest/config';

export default defineConfig({
  resolve: {
    // `@jsxImportSource remix-intlayer` resolves through the package
    // self-reference: point it at the source, not at a built `dist`.
    alias: {
      'remix-intlayer/jsx-dev-runtime': fileURLToPath(
        new URL('./src/jsx-dev-runtime.ts', import.meta.url)
      ),
      'remix-intlayer/jsx-runtime': fileURLToPath(
        new URL('./src/jsx-runtime.ts', import.meta.url)
      ),
    },
  },
  test: {
    environment: 'node',
    globals: true,
    clearMocks: true,
    mockReset: true,
    restoreMocks: true,
    passWithNoTests: true,
    include: ['src/**/*.test.{js,jsx,ts,tsx}'],
    exclude: ['**/node_modules/**', '**/dist/**'],
  },
});
