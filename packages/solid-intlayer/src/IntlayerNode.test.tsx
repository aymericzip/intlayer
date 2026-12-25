import { beforeEach, describe, expect, it, vi } from 'bun:test';

vi.hoisted(() => {
  process.env.INTLAYER_NODE_TYPE_MARKDOWN = 'false';
  process.env.INTLAYER_NODE_TYPE_HTML = 'false';
});

import { renderIntlayerNode } from './IntlayerNode';

// ---------------------------------------------------------------------------
// Mocks
// ---------------------------------------------------------------------------

const mockConfig = vi.hoisted(() => ({
  editor: { enabled: false },
  internationalization: { defaultLocale: 'en', locales: ['en'] },
}));

vi.mock('@intlayer/config/built', () => ({
  default: mockConfig,
  editor: mockConfig.editor,
  internationalization: mockConfig.internationalization,
}));

vi.mock('./editor', () => ({
  ContentSelector: () => null,
}));

vi.mock('./editor/useEditedContentRenderer', () => ({
  EditedContentRenderer: () => null,
}));

import { insert } from '@intlayer/core/transpiler';
import { getDictionary } from './getDictionary';

// ---------------------------------------------------------------------------
// Fixture dictionary
// ---------------------------------------------------------------------------

const dict = {
  key: 'test' as const,
  content: { greeting: 'Hello World', count: 42 },
} as const;

// ---------------------------------------------------------------------------
// renderIntlayerNode – unit tests
// ---------------------------------------------------------------------------

describe('renderIntlayerNode', () => {
  it('exposes .value with the raw string', () => {
    const node = renderIntlayerNode({
      children: 'Hello',
      value: 'Hello',
    });
    expect(node.value).toBe('Hello');
  });

  it('exposes .value with a raw number', () => {
    const node = renderIntlayerNode({ children: 42, value: 42 });
    expect(node.value).toBe(42);
  });

  it('toString() returns the string representation', () => {
    const node = renderIntlayerNode({
      children: 'Hello',
      value: 'Hello',
    });
    expect(node.toString()).toBe('Hello');
  });

  it('template literal coercion returns the raw string', () => {
    const node = renderIntlayerNode({
      children: 'World',
      value: 'World',
    });
    expect(`${node}`).toBe('World');
  });

  it('contains the children inside the internal array', () => {
    const node = renderIntlayerNode({
      children: 'Hello',
      value: 'Hello',
    });
    // Solid targets an array; the raw children should be the first item.
    expect(node[0]).toBe('Hello');
  });

  it('keeps array slice behavior for Solid SSR escaping', () => {
    const node = renderIntlayerNode({
      children: 'Hello',
      value: 'Hello',
    });

    expect<unknown>(node.slice()).toEqual(['Hello']);
  });
});

// ---------------------------------------------------------------------------
// getDictionary – editor disabled (default)
// ---------------------------------------------------------------------------

describe('renderIntlayerNode with renderChildren', () => {
  it('builds the children on first read only, once', () => {
    let buildCount = 0;
    const node = renderIntlayerNode({
      value: 'Hello',
      renderChildren: () => {
        buildCount += 1;
        return 'built';
      },
    });

    expect(buildCount).toBe(0);
    expect(node.value).toBe('Hello');
    expect(String(node)).toBe('Hello');
    expect(buildCount).toBe(0);

    expect(node[0]).toBe('built');
    expect(node[0]).toBe('built');
    expect(buildCount).toBe(1);
  });
});

describe('getDictionary – editor disabled', () => {
  beforeEach(() => {
    mockConfig.editor.enabled = false;
  });

  it('field.value returns the raw string', () => {
    const result = getDictionary(dict, 'en');
    expect(result.greeting.value).toBe('Hello World');
  });

  it('field.value returns the raw number', () => {
    const result = getDictionary(dict, 'en');
    expect(result.count.value).toBe(42);
  });

  it('field.toString() returns the raw string', () => {
    const result = getDictionary(dict, 'en');
    expect(result.greeting.toString()).toBe('Hello World');
  });

  it('children is the raw string (no editor wrapper)', () => {
    const result = getDictionary(dict, 'en');
    // In Solid, the Proxy target is an array; first element is the children.
    expect(result.greeting[0]).toBe('Hello World');
  });
});

// ---------------------------------------------------------------------------
// getDictionary – editor enabled
// ---------------------------------------------------------------------------

describe('getDictionary – editor enabled', () => {
  beforeEach(() => {
    mockConfig.editor.enabled = true;
  });

  it('field.value still returns the raw string', () => {
    const result = getDictionary(dict, 'en');
    expect(result.greeting.value).toBe('Hello World');
  });

  it('field.toString() still returns the raw string', () => {
    const result = getDictionary(dict, 'en');
    expect(result.greeting.toString()).toBe('Hello World');
  });
});

describe('insertion of elements', () => {
  const insertionDictionary = {
    key: 'insertion' as const,
    content: { title: insert('Running in {{framework}}') },
  };

  it('keeps one node for the whole sentence with the editor', () => {
    mockConfig.editor.enabled = true;
    const content = getDictionary(insertionDictionary, 'en') as any;
    const node = content.title({ framework: { props: {} } });

    // A single rendered child, not one selector per text chunk
    expect(node.value).toBe('[[solid-element]]');
    expect(node).toHaveLength(1);
  });

  it('keeps the parts without the editor', () => {
    mockConfig.editor.enabled = false;
    const content = getDictionary(insertionDictionary, 'en') as any;
    const parts = content.title({ framework: { props: {} } });

    expect(parts).toHaveLength(2);
    expect(String(parts[0])).toBe('Running in ');
  });
});
