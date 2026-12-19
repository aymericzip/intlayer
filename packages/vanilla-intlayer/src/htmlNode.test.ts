import { beforeEach, describe, expect, it, vi } from 'bun:test';
import * as NodeTypes from '@intlayer/types/nodeType';

const mockConfig = vi.hoisted(() => ({
  editor: { enabled: false },
  internationalization: { defaultLocale: 'en', locales: ['en'] },
}));

vi.mock('@intlayer/config/built', () => ({
  ...mockConfig,
  default: mockConfig,
}));

// A plain counter: the suite's `mockReset` would empty a `vi.fn` implementation
const renderCounts = vi.hoisted(() => ({ html: 0 }));

vi.mock('@intlayer/core/interpreter', async (importOriginal) => {
  const original =
    await importOriginal<typeof import('@intlayer/core/interpreter')>();

  return {
    ...original,
    getHTML: (...args: Parameters<typeof original.getHTML>) => {
      renderCounts.html++;
      return original.getHTML(...args);
    },
  };
});

import { getDictionary } from './getDictionary';

const source = '<p>Hello <strong>world</strong></p>';

const getHTMLNode = (key: string, content = source): any =>
  (
    getDictionary(
      {
        key,
        content: {
          body: { nodeType: NodeTypes.HTML, [NodeTypes.HTML]: content },
        },
      } as any,
      'en'
    ) as any
  ).body;

describe('vanilla html node', () => {
  beforeEach(() => {
    renderCounts.html = 0;
  });

  it('displays its source without rendering it', () => {
    const node = getHTMLNode('html-display');

    expect(`${node}`).toBe(source);
    expect(String(node)).toBe(source);
    expect(renderCounts.html).toBe(0);
  });

  it('renders the HTML once, on the first read of its value', () => {
    const node = getHTMLNode('html-value');

    expect(node.value).toContain('<strong>world</strong>');
    expect(node.valueOf()).toBe(node.value);
    expect(renderCounts.html).toBe(1);
  });

  it('keeps escaped tags as text in serialized HTML', () => {
    const content = '<p>&lt;br/&gt; &amp;times;</p>';
    const node = getHTMLNode('html-entities', content);

    expect(node.value).toBe(content);
    expect(node.use()).toBe(content);
  });

  it('renders with the given components through use()', () => {
    const node = getHTMLNode('html-use');

    expect(
      node.use({
        strong: ({ children }: { children: string }) => `[${children}]`,
      })
    ).toBe('<p>Hello [world]</p>');
  });
});
