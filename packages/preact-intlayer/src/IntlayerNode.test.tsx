import { afterEach, beforeEach, describe, expect, it, vi } from 'bun:test';
import { Fragment, h, options, render, type VNode } from 'preact';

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
  routing: {
    storage: { cookies: [], localStorage: [], sessionStorage: [], headers: [] },
  },
}));

// isEnabled is a module-level constant in @intlayer/core/editor that is
// evaluated once at import time.  We need a getter so its value can change
// between test cases.
const mockIsEnabled = vi.hoisted(() => ({ value: false }));

vi.mock('@intlayer/config/built', () => ({
  default: mockConfig,
  internationalization: mockConfig.internationalization,
  editor: mockConfig.editor,
  routing: mockConfig.routing,
}));

// The static markdown/HTML renderers import the analytics client; keep it inert.
vi.mock('@intlayer/analytics/isEnabled', () => ({ isEnabled: false }));

// Make isEnabled a live getter so beforeEach can flip it.
vi.mock('@intlayer/core/editor', () => ({
  get isEnabled() {
    return mockIsEnabled.value;
  },
}));

// plugins.tsx imports ContentSelector from './editor/ContentSelector' (not './editor').
vi.mock('./editor/ContentSelector', () => ({
  ContentSelector: vi.fn(({ children }: any) => children),
}));

vi.mock('./editor/useEditedContentRenderer', () => ({
  EditedContentRenderer: ({ children }: any) => children,
}));

// MarkdownRendererPlugin imports ../client/useLocale which reads config at
// module-load time.  Mock the whole markdown module to keep tests isolated.
vi.mock('./markdown', () => ({
  MarkdownMetadataRenderer: () => null,
  MarkdownRendererPlugin: () => null,
}));

import { getDictionary } from './getDictionary';

// ---------------------------------------------------------------------------
// Fixture dictionary
// ---------------------------------------------------------------------------

/**
 * Built per test rather than shared: `getDictionary` memoizes its transform on
 * the dictionary object, so reusing one fixture across the editor-disabled and
 * editor-enabled blocks would serve the second block the first one's content.
 */
const createDictionary = () =>
  ({
    key: 'test' as const,
    content: { greeting: 'Hello World', count: 42 },
  }) as const;

// ---------------------------------------------------------------------------
// renderIntlayerNode – unit tests
// ---------------------------------------------------------------------------

describe('renderIntlayerNode', () => {
  it('exposes .value with the raw string', () => {
    const node = renderIntlayerNode({
      children: 'Hello',
      value: 'Hello',
    }) as any;
    expect(node.value).toBe('Hello');
  });

  it('exposes .value with a raw number', () => {
    const node = renderIntlayerNode({ children: 42 as any, value: 42 }) as any;
    expect(node.value).toBe(42);
  });

  it('wraps a plain string child in a Preact Fragment', () => {
    const node = renderIntlayerNode({
      children: 'Hello',
      value: 'Hello',
    }) as any;
    expect((node as any).type).toBe(Fragment);
  });

  it('preserves a valid VNode child as-is', () => {
    const el = h('span', {}, 'test');
    const node = renderIntlayerNode({ children: el, value: 'test' });
    expect((node as any).type).toBe('span');
  });

  it('exposes additionalProps through the Proxy', () => {
    const node = renderIntlayerNode({
      children: 'Hello',
      value: 'Hello',
      additionalProps: { 'data-custom': 'bar' },
    });
    expect((node as any)['data-custom']).toBe('bar');
  });

  describe('vnode reuse', () => {
    const previousVNodeHook = options.vnode;

    afterEach(() => {
      options.vnode = previousVNodeHook;
    });

    it('makes its own fragment the node instead of copying it', () => {
      const createdVNodes: VNode[] = [];
      options.vnode = (vnode) => {
        createdVNodes.push(vnode);
      };

      const node = renderIntlayerNode({ children: 'Hello', value: 'Hello' });

      // The node is typed as its content: compare identities as `unknown`
      expect<unknown>(node).toBe(createdVNodes.at(-1));
      expect(`${node}`).toBe('Hello');
    });

    it('copies a frozen fragment', () => {
      let frozenVNode: VNode | undefined;
      options.vnode = (vnode) => {
        frozenVNode = Object.freeze(vnode);
      };

      const node = renderIntlayerNode({ children: 'Hello', value: 'Hello' });

      expect(node).not.toBe(frozenVNode);
      expect((node as unknown as VNode).type).toBe(Fragment);
      expect(node.value).toBe('Hello');
      expect(`${node}`).toBe('Hello');
    });

    it('copies a vnode it was given, leaving it untouched', () => {
      const element = h('b', {}, 'Bold');

      const node = renderIntlayerNode({ children: element, value: 'Bold' });

      expect(node).not.toBe(element);
      expect('value' in element).toBe(false);
      expect(Object.getPrototypeOf(element)).toBe(Object.prototype);
    });

    it('renders the same node twice', () => {
      const container = document.createElement('div');
      const node = renderIntlayerNode({ children: 'Hello', value: 'Hello' });

      render(h('p', {}, node, ' ', node), container);

      expect(container.textContent).toBe('Hello Hello');
    });
  });
});

// ---------------------------------------------------------------------------
// getDictionary – editor disabled (default)
// ---------------------------------------------------------------------------

describe('getDictionary – editor disabled', () => {
  beforeEach(() => {
    mockConfig.editor.enabled = false;
    mockIsEnabled.value = false;
  });

  it('field.value returns the raw string', () => {
    const result = getDictionary(createDictionary(), 'en' as any);
    expect((result as any).greeting.value).toBe('Hello World');
  });

  it('field.value returns the raw number', () => {
    const result = getDictionary(createDictionary(), 'en' as any);
    expect((result as any).count.value).toBe(42);
  });

  it('field renders as a plain Fragment (no editor wrapper)', () => {
    const result = getDictionary(createDictionary(), 'en' as any);
    expect((result as any).greeting.type).toBe(Fragment);
  });
});

// ---------------------------------------------------------------------------
// getDictionary – editor enabled
// ---------------------------------------------------------------------------

describe('getDictionary – editor enabled', () => {
  beforeEach(() => {
    mockConfig.editor.enabled = true;
    mockIsEnabled.value = true;
  });

  afterEach(() => {
    mockIsEnabled.value = false;
  });

  it('field.value still returns the raw string', () => {
    const result = getDictionary(createDictionary(), 'en' as any);
    expect((result as any).greeting.value).toBe('Hello World');
  });

  it('field renders through the (mocked) editor wrapper', () => {
    const result = getDictionary(createDictionary(), 'en' as any);
    expect((result as any).greeting.type).not.toBe(Fragment);
  });
});
