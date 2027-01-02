import { afterEach, describe, expect, it, vi } from 'bun:test';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { html, md } from '@intlayer/core/transpiler';
import { h, render, type VNode } from 'preact';
import { Suspense } from 'preact/compat';

const mockConfig = vi.hoisted(() => ({
  editor: { enabled: false },
  internationalization: { defaultLocale: 'en', locales: ['en'] },
  routing: {
    storage: { cookies: [], localStorage: [], sessionStorage: [], headers: [] },
  },
}));

vi.mock('@intlayer/config/built', () => ({
  default: mockConfig,
  editor: mockConfig.editor,
  internationalization: mockConfig.internationalization,
  routing: mockConfig.routing,
}));

vi.mock('@intlayer/analytics/isEnabled', () => ({ isEnabled: false }));

import { getDictionary } from './getDictionary';
import { MarkdownProvider } from './markdown/MarkdownProvider';

const dictionary = {
  key: 'renderers-cold-start',
  content: {
    article: md('# Title\n\nSome **bold** text'),
    notice: html('Read <em>this</em>'),
  },
} as const;

describe('markdown and HTML renderers outside the browser build', () => {
  const container = document.createElement('div');

  afterEach(() => render(null, container));

  // `--isolate` gives this file a fresh module graph: a lazily imported
  // renderer would still be loading, and the boundary would show its fallback
  it('render in place on the first render of a cold process', () => {
    const content = getDictionary(dictionary as never, 'en') as unknown as {
      article: VNode;
      notice: VNode;
    };

    render(
      h(
        Suspense,
        { fallback: h('p', {}, 'loading') },
        h(
          MarkdownProvider,
          {},
          h('article', {}, content.article),
          h('aside', {}, content.notice)
        )
      ),
      container
    );

    expect(container.innerHTML).toContain('<strong>bold</strong>');
    expect(container.innerHTML).toContain('<em>this</em>');
    expect(container.innerHTML).not.toContain('loading');
  });

  it('maps each built server module to its browser version', () => {
    const packageJson = JSON.parse(
      readFileSync(join(import.meta.dir, '..', 'package.json'), 'utf8')
    ) as { browser: Record<string, string> };

    expect(packageJson.browser).toEqual({
      './dist/esm/markdown/markdownCompiler.mjs':
        './dist/esm/markdown/markdownCompiler.browser.mjs',
      './dist/cjs/markdown/markdownCompiler.cjs':
        './dist/cjs/markdown/markdownCompiler.browser.cjs',
      './dist/esm/renderers.mjs': './dist/esm/renderers.browser.mjs',
      './dist/cjs/renderers.cjs': './dist/cjs/renderers.browser.cjs',
    });
  });
});
