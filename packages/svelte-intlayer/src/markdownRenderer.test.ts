import { describe, expect, it, vi } from 'bun:test';
import { md } from '@intlayer/core/transpiler';
import { registerSvelteLoader } from '../test/svelteLoader';

const mockConfig = vi.hoisted(() => ({
  editor: { enabled: false },
  internationalization: { defaultLocale: 'en', locales: ['en'] },
  routing: { mode: 'prefix-no-default', storage: [] },
}));

vi.mock('@intlayer/config/built', () => ({
  default: mockConfig,
  editor: mockConfig.editor,
  internationalization: mockConfig.internationalization,
  routing: mockConfig.routing,
}));

registerSvelteLoader('server');

const { render } = await import('svelte/server');
const { getDictionary } = await import('./getDictionary');
const { default: MarkdownProviderHarness } =
  await import('../test/fixtures/MarkdownProviderHarness.svelte');

type TagProps = { children?: string[] };

/** A string component rendering `tagName` with a marker class. */
const markedTag =
  (tagName: string, className: string) =>
  ({ children = [] }: TagProps): string =>
    `<${tagName} class="${className}">${children.join('')}</${tagName}>`;

/** Interprets a markdown node the way `useIntlayer` does. */
const getMarkdownNode = (source: string) =>
  getDictionary(
    { key: 'markdown-node', content: { article: md(source) } } as never,
    'en'
  ).article as unknown as Parameters<typeof render>[0] & {
    metadata: Record<string, unknown>;
    toString: () => string;
    use: (components: Record<string, unknown>) => Parameters<typeof render>[0];
  };

/** Server-renders a component and strips Svelte's hydration comments. */
const renderToHTML = (
  component: Parameters<typeof render>[0],
  props: Record<string, unknown> = {}
): string =>
  render(component, { props } as Parameters<typeof render>[1]).body.replace(
    /<!--[^>]*-->/g,
    ''
  );

describe('markdown node', () => {
  it('renders on the server, with no chunk to wait for', () => {
    const html = renderToHTML(getMarkdownNode('## Title\n\nSome **bold**'));

    expect(html).toContain('<h2');
    expect(html).toContain('<strong>bold</strong>');
  });

  it('hands the use() components to the renderer', () => {
    const node = getMarkdownNode('## Title');

    expect(renderToHTML(node.use({ h2: markedTag('h2', 'local') }))).toContain(
      '<h2 class="local">Title</h2>'
    );
  });

  it('merges the use() components over the provider ones', () => {
    const html = renderToHTML(MarkdownProviderHarness, {
      value: '## Title\n\n<Callout>Note</Callout>',
      components: {
        h2: markedTag('h2', 'provider'),
        Callout: markedTag('aside', 'callout'),
      },
      rendererComponents: { h2: markedTag('h2', 'local') },
    });

    expect(html).toContain('<h2 class="local">Title</h2>');
    expect(html).toContain('<aside class="callout">Note</aside>');
  });

  it('serialises to HTML with toString()', () => {
    expect(getMarkdownNode('Some **bold**').toString()).toContain(
      '<strong>bold</strong>'
    );
  });

  it('reads the front matter on the first synchronous read', () => {
    const node = getMarkdownNode(
      '---\ntitle: Release notes\n---\n\n## Heading'
    );

    expect(String(node.metadata.title)).toBe('Release notes');
  });
});
