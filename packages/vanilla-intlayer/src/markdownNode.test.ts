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

// Plain counters: the suite's `mockReset` would empty `vi.fn` implementations
const callCounts = vi.hoisted(() => ({ compile: 0, frontMatter: 0 }));

vi.mock('@intlayer/core/markdown', async (importOriginal) => {
  const original =
    await importOriginal<typeof import('@intlayer/core/markdown')>();

  return {
    ...original,
    compileWithOptions: (
      ...args: Parameters<typeof original.compileWithOptions>
    ) => {
      callCounts.compile++;
      return original.compileWithOptions(...args);
    },
    getMarkdownMetadata: (
      ...args: Parameters<typeof original.getMarkdownMetadata>
    ) => {
      callCounts.frontMatter++;
      return original.getMarkdownMetadata(...args);
    },
  };
});

import { getDictionary } from './getDictionary';

const source = '---\ntitle: Hello\n---\n# Body';

const getMarkdownNode = (key: string): any =>
  (
    getDictionary(
      {
        key,
        content: {
          body: { nodeType: NodeTypes.MARKDOWN, [NodeTypes.MARKDOWN]: source },
        },
      } as any,
      'en'
    ) as any
  ).body;

describe('vanilla markdown node', () => {
  beforeEach(() => {
    callCounts.compile = 0;
    callCounts.frontMatter = 0;
  });

  it('displays its source without compiling or parsing anything', () => {
    const node = getMarkdownNode('markdown-display');

    expect(`${node}`).toBe(source);
    expect(String(node)).toBe(source);
    expect(callCounts).toEqual({ compile: 0, frontMatter: 0 });
  });

  it('compiles the HTML once, on the first read of its value', () => {
    const node = getMarkdownNode('markdown-value');

    expect(node.value).toContain('Body');
    expect(node.value).toContain('<h1');
    expect(node.valueOf()).toBe(node.value);
    expect(callCounts.compile).toBe(1);
  });

  it('parses the front matter once, on the first read of its metadata', () => {
    const node = getMarkdownNode('markdown-metadata');

    expect(node.metadata.title.value).toBe('Hello');
    expect(node.metadata.title.value).toBe('Hello');
    expect(callCounts).toEqual({ compile: 0, frontMatter: 1 });
  });

  it('displays a metadata value, not the markdown it comes from', () => {
    const node = getMarkdownNode('markdown-metadata-display');

    expect(`${node.metadata.title}`).toBe('Hello');
    expect(String(node.metadata.title)).toBe('Hello');
  });

  it('compiles with the given components through use()', () => {
    const node = getMarkdownNode('markdown-use');

    expect(
      node.use({ h1: ({ children }: { children: string }) => `[${children}]` })
    ).toContain('[Body]');
  });
});
