import { describe, expect, it } from 'bun:test';
import { getFileLogo } from './getFileLogo';

describe('getFileLogo', () => {
  it.each([
    ['src/component.content.ts', 'typescript'],
    ['src/Component.tsx', 'react'],
    ['src/component.js', 'vanilla'],
    ['src/Component.vue', 'vue'],
    ['src/Component.svelte', 'svelte'],
  ] as const)('reads the extension of %s', (path, logo) => {
    expect(getFileLogo(path)).toBe(logo);
  });

  it.each([
    ['Component.tsx', 'solid-js', 'solid'],
    ['Component.tsx', 'solid-intlayer/flags', 'solid'],
    ['Component.tsx', 'preact-intlayer', 'preact'],
    ['Component.tsx', 'next-intlayer', 'react'],
    ['component.component.ts', '@angular/core', 'angular'],
    ['Component.ts', 'lit', 'lit'],
    ['Component.ts', 'lit/decorators.js', 'lit'],
    ['Component.ts', 'little-library', 'typescript'],
  ] as const)('reads %s importing %s', (path, packageName, logo) => {
    expect(getFileLogo(path, `import { a } from "${packageName}";`)).toBe(logo);
  });

  it('ignores the imports of the content and configuration files', () => {
    const code = `import { a } from 'solid-js';`;

    expect(getFileLogo('page.content.tsx', code)).toBe('react');
    expect(getFileLogo('vite.config.ts', code)).toBe('typescript');
  });

  it('returns nothing for a file without a logo', () => {
    expect(getFileLogo('i18n/en/component.json')).toBeUndefined();
    expect(getFileLogo('LICENSE')).toBeUndefined();
  });
});
