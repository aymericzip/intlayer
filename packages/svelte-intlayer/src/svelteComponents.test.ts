import { describe, expect, it, vi } from 'bun:test';
import { registerSvelteLoader } from '../test/svelteLoader';

const mockConfig = vi.hoisted(() => ({
  editor: { enabled: false },
  internationalization: { defaultLocale: 'en', locales: ['en'] },
}));

vi.mock('@intlayer/config/built', () => ({
  default: mockConfig,
  editor: mockConfig.editor,
  internationalization: mockConfig.internationalization,
}));

registerSvelteLoader('server');

const { render } = await import('svelte/server');
const { default: ContentSelector } =
  await import('./editor/ContentSelector.svelte');
const { default: IntlayerNodeWrapper } =
  await import('./IntlayerNodeWrapper.svelte');
const { default: MarkdownProviderHarness } =
  await import('../test/fixtures/MarkdownProviderHarness.svelte');
const { default: LegacyMarkdownProviderHarness } =
  await import('../test/fixtures/LegacyMarkdownProviderHarness.svelte');
const { default: HTMLProviderHarness } =
  await import('../test/fixtures/HTMLProviderHarness.svelte');
const { default: LegacyContentSelectorHarness } =
  await import('../test/fixtures/LegacyContentSelectorHarness.svelte');

type TagProps = { children?: string[] };

/** A string component rendering `tagName` with a marker class. */
const markedTag =
  (tagName: string, className: string) =>
  ({ children = [] }: TagProps): string =>
    `<${tagName} class="${className}">${children.join('')}</${tagName}>`;

/** Server-renders a component and strips Svelte's hydration comments. */
const renderToHTML = (
  component: Parameters<typeof render>[0],
  props: Record<string, unknown>
): string =>
  render(component, { props } as Parameters<typeof render>[1]).body.replace(
    /<!--[^>]*-->/g,
    ''
  );

describe('MarkdownProvider props', () => {
  it('applies the components passed as a prop', () => {
    const html = renderToHTML(MarkdownProviderHarness, {
      value: '## Title',
      components: { h2: markedTag('h2', 'provider-heading') },
    });

    expect(html).toContain('<h2 class="provider-heading">Title</h2>');
  });

  it('lets the renderer components override the provider ones', () => {
    const html = renderToHTML(MarkdownProviderHarness, {
      value: '## Title',
      components: { h2: markedTag('h2', 'provider-heading') },
      rendererComponents: { h2: markedTag('h2', 'renderer-heading') },
    });

    expect(html).toContain('<h2 class="renderer-heading">Title</h2>');
  });

  it('applies the wrapper and forceBlock props', () => {
    const html = renderToHTML(MarkdownProviderHarness, {
      value: 'Inline text',
      wrapper: 'section',
      forceBlock: true,
    });

    expect(html).toContain('<section>');
    expect(html).toContain('<p>Inline text</p>');
  });

  it('hands the source to a custom renderMarkdown', () => {
    const html = renderToHTML(MarkdownProviderHarness, {
      value: '## Title',
      renderMarkdown: (markdown: string) => `<pre>${markdown}</pre>`,
    });

    expect(html).toContain('<pre>## Title</pre>');
  });

  it('receives the slot content of a legacy-mode parent as children', () => {
    const html = renderToHTML(LegacyMarkdownProviderHarness, {
      value: '## Title',
      components: { h2: markedTag('h2', 'legacy-heading') },
    });

    expect(html).toContain('<h2 class="legacy-heading">Title</h2>');
  });
});

describe('HTMLProvider props', () => {
  it('applies the components passed as a prop', () => {
    const html = renderToHTML(HTMLProviderHarness, {
      value: '<p>Hello <strong>world</strong></p>',
      components: { strong: markedTag('strong', 'provider-strong') },
    });

    expect(html).toContain('<strong class="provider-strong">world</strong>');
  });

  it('lets the renderer components override the provider ones', () => {
    const html = renderToHTML(HTMLProviderHarness, {
      value: '<p>Hello <strong>world</strong></p>',
      components: { strong: markedTag('strong', 'provider-strong') },
      rendererComponents: { strong: markedTag('strong', 'renderer-strong') },
    });

    expect(html).toContain('<strong class="renderer-strong">world</strong>');
  });

  it('hands the renderer components to a custom renderHTML', () => {
    const renderHTML = vi.fn(() => '<i>custom</i>');
    const rendererComponents = { strong: markedTag('strong', 'x') };

    const html = renderToHTML(HTMLProviderHarness, {
      value: '<p>Hello</p>',
      renderHTML,
      rendererComponents,
    });

    expect(html).toContain('<i>custom</i>');
    expect(renderHTML).toHaveBeenCalledWith('<p>Hello</p>', {
      components: rendererComponents,
    });
  });
});

describe('ContentSelector', () => {
  const selectorProps = {
    dictionaryKey: 'app',
    keyPath: [{ type: 'object', key: 'title' }],
  };

  it('renders its children inside the wrapper', () => {
    const html = renderToHTML(IntlayerNodeWrapper, {
      Renderer: ContentSelector,
      rendererProps: selectorProps,
      value: 'Hello',
    });

    expect(html).toBe(
      `<intlayer-content-selector-wrapper key-path="${JSON.stringify(
        selectorProps.keyPath
      ).replaceAll(
        '"',
        '&quot;'
      )}" dictionary-key="app">Hello</intlayer-content-selector-wrapper>`
    );
  });

  it('receives the slot content of a legacy-mode parent as children', () => {
    const html = renderToHTML(LegacyContentSelectorHarness, {
      dictionaryKey: 'app',
    });

    expect(html).toContain('dictionary-key="app"><b>legacy child</b></');
  });
});

describe('IntlayerNodeWrapper', () => {
  it('renders the raw value without a renderer', () => {
    expect(renderToHTML(IntlayerNodeWrapper, { value: 'Plain' })).toBe('Plain');
  });

  it('renders an HTML tag renderer around the value', () => {
    const html = renderToHTML(IntlayerNodeWrapper, {
      Renderer: 'em',
      rendererProps: { class: 'tag' },
      value: 'Tagged',
    });

    expect(html).toBe('<em class="tag">Tagged</em>');
  });
});
