import { describe, expect, it } from 'bun:test';
import { detectProjectFramework } from './detectProjectFramework';

const toDependencies = (packages: string[]): Record<string, string> =>
  Object.fromEntries(packages.map((packageName) => [packageName, 'latest']));

describe('detectProjectFramework', () => {
  it.each([
    ['nextjs', ['react', 'react-dom', 'next']],
    ['nuxt', ['vue', 'nuxt', 'vue-router']],
    ['sveltekit', ['svelte', 'vite', '@sveltejs/kit']],
    ['solid', ['solid-js', '@tanstack/solid-start', 'vite']],
    ['react', ['react', '@tanstack/react-start', 'vite']],
    ['vue', ['vue-intlayer', 'vite']],
    ['react-router', ['react', 'express', '@react-router/dev']],
    ['astro', ['astro', 'react', 'vue', 'svelte', 'solid-js']],
    ['analog', ['@angular/core', '@analogjs/platform', 'vite']],
    ['react-native', ['react', 'react-native', 'expo']],
    ['lynx', ['@lynx-js/react', 'react-intlayer']],
    ['react', ['react', 'vite']],
    ['express', ['express', 'express-intlayer']],
    ['vanilla', ['vite', 'vanilla-intlayer']],
  ] as const)('detects %s', (framework, packages) => {
    expect(detectProjectFramework(toDependencies([...packages]))).toBe(
      framework
    );
  });

  it('returns undefined when no framework is installed', () => {
    expect(
      detectProjectFramework(toDependencies(['intlayer', 'typescript']))
    ).toBeUndefined();
  });
});
