import { describe, expect, it, vi } from 'bun:test';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { type FC, type ReactNode, Suspense } from 'react';
import { renderToReadableStream } from 'react-dom/server';

const mockConfig = vi.hoisted(() => ({
  editor: { enabled: false },
  internationalization: { defaultLocale: 'en', locales: ['en'] },
}));

vi.mock('@intlayer/config/built', () => ({
  ...mockConfig,
  default: mockConfig,
}));

vi.mock('./editor', () => ({
  ContentSelector: ({ children }: { children: ReactNode }) => children,
}));

import { getDictionary } from './getDictionary';

const dictionary = {
  key: 'renderers-cold-start',
  content: {
    article: {
      $md: '# Title\n\nSome **bold** text',
    },
    notice: {
      $html: 'Read <em>this</em>',
      $tags: {},
    },
  },
};

/** Reads a whole server stream as text. */
const readStream = async (stream: ReadableStream<Uint8Array>) =>
  new Response(stream).text();

describe('markdown and HTML renderers on the server', () => {
  // `--isolate` gives this file a fresh module graph: this is the first render
  // of the process, when a lazily imported renderer would still be loading
  it('render in place on the first stream of a cold process', async () => {
    const content = getDictionary(dictionary as never, 'en') as unknown as {
      article: ReactNode;
      notice: ReactNode;
    };

    const Page: FC = () => (
      <main>
        <Suspense fallback={<p>loading</p>}>
          <article>{content.article}</article>
          <aside>{content.notice}</aside>
        </Suspense>
      </main>
    );

    const html = await readStream(await renderToReadableStream(<Page />));

    expect(html).toContain('<h1');
    expect(html).toContain('<strong>bold</strong>');
    expect(html).toContain('<em>this</em>');
    // Nothing streamed after the shell: no pending boundary, no placeholder
    expect(html).not.toContain('loading');
    expect(html).not.toContain('<!--$?-->');
    expect(html).not.toContain('<template');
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
