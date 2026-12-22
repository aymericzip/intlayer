import { beforeEach, describe, expect, it, vi } from 'bun:test';
import {
  type Component,
  createSSRApp,
  defineComponent,
  h,
  type VNode,
} from 'vue';
import { renderToString } from 'vue/server-renderer';
import { renderIntlayerNode } from './renderIntlayerNode';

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

// The editor module exports .vue components – mock the whole module.
vi.mock('./editor', () => ({
  ContentSelector: {},
}));

// useMarkdown may have complex deps; mock it out.
vi.mock('./markdown/installIntlayerMarkdown', () => ({
  useMarkdown: () => null,
}));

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
    const node = renderIntlayerNode({ value: 'Hello', children: 'Hello' });
    expect(node.value).toBe('Hello');
  });

  it('exposes .value with a raw number', () => {
    const node = renderIntlayerNode({ value: 42, children: 42 });
    expect(node.value).toBe(42);
  });

  it('toString() returns the string representation', () => {
    const node = renderIntlayerNode({ value: 'Hello', children: 'Hello' });
    expect(node.toString()).toBe('Hello');
  });

  it('String() coercion returns the raw string', () => {
    const node = renderIntlayerNode({ value: 'Hello', children: 'Hello' });
    expect(String(node)).toBe('Hello');
  });

  it('template literal coercion returns the raw string', () => {
    const node = renderIntlayerNode({ value: 'World', children: 'World' });
    expect(`${node}`).toBe('World');
  });

  it('.raw mirrors the reactive value', () => {
    const node = renderIntlayerNode({ value: 'Hello', children: 'Hello' });
    expect(node.raw).toBe('Hello');
  });

  // Unhead resolves the functions of `useHead` by calling them: a node called
  // outside a render must give its text, not the editor selector VNode
  it('gives its value when called outside a render', () => {
    const node = renderIntlayerNode({
      value: 'Title',
      children: () => h('span', 'Title'),
    });

    expect((node as unknown as () => unknown)()).toBe('Title');
  });

  it('renders its children inside a render', async () => {
    const node = renderIntlayerNode({
      value: 'Title',
      children: () => h('strong', 'Title'),
    });

    const html = await renderToString(
      createSSRApp({ render: () => h(node as unknown as Component) })
    );

    expect(html).toBe('<strong>Title</strong>');
  });
});

// ---------------------------------------------------------------------------
// getDictionary – editor disabled (default)
// ---------------------------------------------------------------------------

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

  it('children is the raw value (not a Vue h() call) when editor is disabled', () => {
    const result = getDictionary(dict, 'en');
    // When editor disabled the node's render fn just returns the raw string, not a VNode.
    const rendered = result.greeting.render();
    expect(rendered).toBe('Hello World');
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

  // The components render the HTML: as props of the selector they would fall
  // through as attributes ("Extraneous non-props attributes")
  it('keeps the components of an html node out of the selector props', () => {
    const { notice } = getDictionary(
      {
        key: 'html-test',
        content: { notice: { nodeType: 'html', html: '<p>Notice</p>' } },
      } as never,
      'en'
    ) as unknown as {
      notice: { use: (components: object) => { render: () => VNode } };
    };
    const Strong = defineComponent({ render: () => h('strong') });

    const selector = notice.use({ strong: Strong }).render();

    expect(Object.keys(selector.props ?? {}).sort()).toEqual([
      'dictionaryKey',
      'keyPath',
    ]);
  });
});
