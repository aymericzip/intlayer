import { beforeEach, describe, expect, it, vi } from 'bun:test';
import * as NodeTypes from '@intlayer/types/nodeType';
import { renderToStaticMarkup } from 'react-dom/server';

const mockConfig = vi.hoisted(() => ({
  editor: { enabled: false },
  internationalization: { defaultLocale: 'en', locales: ['en'] },
}));

vi.mock('@intlayer/config/built', () => ({
  ...mockConfig,
  default: mockConfig,
}));

// A plain counter: the suite's `mockReset` would empty a `vi.fn` implementation
const frontMatterReads = vi.hoisted(() => ({ count: 0 }));

vi.mock('@intlayer/core/markdown', async (importOriginal) => {
  const original =
    await importOriginal<typeof import('@intlayer/core/markdown')>();

  return {
    ...original,
    getMarkdownMetadata: (
      ...args: Parameters<typeof original.getMarkdownMetadata>
    ) => {
      frontMatterReads.count++;
      return original.getMarkdownMetadata(...args);
    },
  };
});

import { getDictionary } from './getDictionary';

const getMarkdownNode = (key: string): any =>
  (
    getDictionary(
      {
        key,
        content: {
          body: {
            nodeType: NodeTypes.MARKDOWN,
            [NodeTypes.MARKDOWN]: '---\ntitle: Hello\n---\n# Body',
          },
        },
      } as any,
      'en'
    ) as any
  ).body;

describe('markdown node metadata', () => {
  beforeEach(() => {
    frontMatterReads.count = 0;
  });

  it('parses no front matter while the node is only built', () => {
    getMarkdownNode('markdown-built');

    expect(frontMatterReads.count).toBe(0);
  });

  it('parses the front matter once, on the first read of metadata', () => {
    const node = getMarkdownNode('markdown-read');

    expect(node.metadata.title.value).toBe('Hello');
    expect(node.metadata.title.value).toBe('Hello');
    expect(frontMatterReads.count).toBe(1);
  });

  it('renders a metadata value, not the markdown it comes from', () => {
    const node = getMarkdownNode('markdown-render');

    expect(renderToStaticMarkup(<p>{node.metadata.title}</p>)).toBe(
      '<p>Hello</p>'
    );
  });

  it('shares the metadata with the nodes use() returns', () => {
    const node = getMarkdownNode('markdown-use');
    const customized = node.use({ h1: 'h2' });

    expect(customized.metadata).toBe(node.metadata);
    expect(frontMatterReads.count).toBe(1);
  });
});
