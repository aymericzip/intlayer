import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    environment: 'jsdom',
    globals: true,
    clearMocks: true,
    mockReset: true,
    restoreMocks: true,
    passWithNoTests: true,
    include: ['src/**/*.test.{js,jsx,ts,tsx}'],
    // next-i18next imports `next/navigation` without extension, which Node's
    // ESM loader cannot resolve (`next` has no `exports` map); Vite can.
    server: { deps: { inline: ['next-i18next'] } },
    exclude: ['**/node_modules/**', '**/dist/**'],
    typecheck: {
      // API parity with the upstream library — see @utils/compat-api-parity.
      enabled: true,
      include: ['src/**/*.test-d.ts'],
      tsconfig: './tsconfig.json',
      ignoreSourceErrors: true,
    },
  },
});
