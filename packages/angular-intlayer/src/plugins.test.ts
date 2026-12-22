import { describe, expect, it, vi } from 'bun:test';
import { computed } from '@angular/core';

// ---------------------------------------------------------------------------
// Mocks
// ---------------------------------------------------------------------------

const mockConfig = vi.hoisted(() => ({
  editor: { enabled: false },
  internationalization: { defaultLocale: 'en', locales: ['en'] },
}));

vi.mock('@intlayer/config/built', () => ({
  default: mockConfig,
  internationalization: mockConfig.internationalization,
  editor: mockConfig.editor,
}));

vi.mock('./editor/ContentSelector.component', () => ({
  ContentSelectorWrapperComponent: class {},
}));

/**
 * Holds the markdown renderer chunk until the test releases it, mirroring a
 * code-split module that lands after the first dictionary evaluation.
 */
const rendererChunk = vi.hoisted(() => {
  let release!: () => void;
  const loaded = new Promise<void>((resolve) => {
    release = resolve;
  });
  return { loaded, release };
});

vi.mock('./markdown/installIntlayerMarkdown', async (importActual) => {
  await rendererChunk.loaded;
  return importActual();
});

import { getDictionary } from './getDictionary';
import { getTrustedRenderer } from './html/trustedNode';
import { renderTrustedNode } from './html/trustedRender';

// ---------------------------------------------------------------------------
// Fixture dictionary
// ---------------------------------------------------------------------------

const dictionary = {
  key: 'test' as const,
  content: {
    markdownContent: { nodeType: 'markdown', markdown: '# Title' },
    htmlContent: { nodeType: 'html', html: '<p>Hello <b>world</b></p>' },
  },
} as const;

// ---------------------------------------------------------------------------
// Code-split markdown renderer – reactivity
//
// Angular has no Suspense: the dictionary `computed` must depend on the
// renderer chunk so bindings re-render once it lands, instead of staying on
// the raw source until the next locale switch.
// ---------------------------------------------------------------------------

describe('markdown renderer chunk', () => {
  const content = computed(() => getDictionary(dictionary, 'en' as any) as any);

  it('stringifies to the raw source while the chunk is loading', () => {
    expect(String(content().markdownContent)).toBe('# Title');
    expect(String(content().htmlContent)).toBe('<p>Hello <b>world</b></p>');
  });

  it('re-evaluates the dictionary once the chunk lands', async () => {
    const pendingContent = content();

    rendererChunk.release();

    // The import can resolve before the plugin updates its renderer signal.
    await expect.poll(() => content()).not.toBe(pendingContent);

    const resolvedContent = content();

    expect(String(resolvedContent.markdownContent)).toBe(
      '<h1 id="title">Title</h1>'
    );
    expect(resolvedContent.markdownContent.value).toBe('# Title');
  });

  it('keeps html source untouched and applies component overrides', () => {
    const resolvedContent = content();

    expect(String(resolvedContent.htmlContent)).toBe(
      '<p>Hello <b>world</b></p>'
    );
    expect(
      String(resolvedContent.htmlContent.use({ b: { class: 'strong' } }))
    ).toBe('<span><p>Hello <b class="strong">world</b></p></span>');
  });

  it('gives html and markdown nodes a trusted renderer with components', () => {
    const resolvedContent = content();
    const markdownRenderer = getTrustedRenderer(
      resolvedContent.markdownContent
    );
    const htmlRenderer = getTrustedRenderer(
      resolvedContent.htmlContent.use({ b: { class: 'strong' } })
    );

    expect(markdownRenderer?.kind).toBe('markdown');
    expect(htmlRenderer?.kind).toBe('html');
    expect(renderTrustedNode(resolvedContent.markdownContent, {})).toBe(
      '<h1 id="title">Title</h1>'
    );
    expect(
      renderTrustedNode(
        resolvedContent.htmlContent.use({ b: { class: 'strong' } }),
        { html: { p: ({ children }) => `<div>${children}</div>` } }
      )
    ).toBe('<div>Hello <b class="strong">world</b></div>');
  });
});
