import { defineConfig } from 'vitest/config';

export default defineConfig({
  resolve: {
    // Bun installs one copy of a router per React peer: without deduping, the
    // router can load a React other than the one rendering the tests
    dedupe: ['react', 'react-dom', 'react-router', '@tanstack/react-router'],
  },
  test: {
    environment: 'jsdom',
    environmentOptions: {
      jsdom: {
        runScripts: 'outside-only',
      },
    },
    setupFiles: ['./test/setup.ts'],
    globals: true,
    clearMocks: true,
    mockReset: true,
    restoreMocks: true,
    passWithNoTests: true,
    include: ['src/**/*.test.{js,jsx,ts,tsx}'],
    exclude: ['**/node_modules/**', '**/dist/**'],
    typecheck: {
      enabled: true,
      include: ['src/**/*.test-d.{ts,tsx}'],
      // Only report errors raised by the type tests themselves: the package's
      // own sources are covered by `bun run typecheck`.
      ignoreSourceErrors: true,
    },
  },
});
