import { afterEach, beforeEach, describe, expect, it, vi } from 'bun:test';
import { createElement, Fragment, isValidElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';

vi.hoisted(() => {
  process.env.INTLAYER_NODE_TYPE_MARKDOWN = 'false';
  process.env.INTLAYER_NODE_TYPE_HTML = 'false';
});

import { getReactElement } from '../test/getReactElement';
import { renderIntlayerNode } from './IntlayerNode';

// ---------------------------------------------------------------------------
// Mocks – must be declared before any imports that transitively load them.
// ---------------------------------------------------------------------------

const mockConfig = vi.hoisted(() => ({
  editor: { enabled: false },
  internationalization: { defaultLocale: 'en', locales: ['en'] },
}));

// isEnabled is a module-level constant in @intlayer/core/editor that is
// evaluated once at import time.  We need a getter so its value can change
// between test cases.
const mockIsEnabled = vi.hoisted(() => ({ value: false }));

vi.mock('@intlayer/config/built', () => ({
  ...mockConfig,
  default: mockConfig,
}));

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

// Imported after mocks so that plugin modules pick up the mocked config.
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
    const node = renderIntlayerNode({ children: 'Hello', value: 'Hello' });
    expect(node.value).toBe('Hello');
  });

  it('exposes .value with a raw number', () => {
    const node = renderIntlayerNode({ children: 42, value: 42 });
    expect(node.value).toBe(42);
  });

  it('wraps a plain string child in a React Fragment', () => {
    const node = renderIntlayerNode({ children: 'Hello', value: 'Hello' });
    expect(getReactElement(node).type).toBe(Fragment);
  });

  it('preserves a valid ReactElement child as-is', () => {
    const el = createElement('span', {}, 'test');
    const node = renderIntlayerNode({ children: el, value: 'test' });
    expect(getReactElement(node).type).toBe('span');
  });

  it('exposes additionalProps through the Proxy', () => {
    const node = renderIntlayerNode({
      children: 'Hello',
      value: 'Hello',
      additionalProps: { 'data-custom': 'bar' },
    });
    expect(node).toHaveProperty('data-custom', 'bar');
  });

  it('preserves non-enumerable React 19 dev properties on ReactElement children', () => {
    const el = createElement('span', {}, 'test') as any;
    const node = renderIntlayerNode({ children: el, value: 'test' }) as any;

    expect(node._debugInfo).toBe(el._debugInfo);
    expect(node._debugStack).toBe(el._debugStack);
    expect(node._debugTask).toBe(el._debugTask);
    expect(node.ref).toBe(el.ref);
    expect(Object.keys(node)).not.toContain('_debugStack');
  });
});

describe('renderIntlayerNode – value behaviour', () => {
  it('is a plain element, not a Proxy, and behaves like its value', () => {
    const node = renderIntlayerNode({ children: 'Hello', value: 'Hello' });

    expect(isValidElement(node)).toBe(true);
    expect(node.toUpperCase()).toBe('HELLO');
    expect('toUpperCase' in node).toBe(true);
    expect(node.length).toBe(5);
    expect(`${node}!`).toBe('Hello!');
  });

  it('renders its value', () => {
    expect(
      renderToStaticMarkup(
        createElement(
          'p',
          null,
          renderIntlayerNode({ children: 'Hi', value: 'Hi' }),
          ' ',
          renderIntlayerNode({ children: 3, value: 3 })
        )
      )
    ).toBe('<p>Hi 3</p>');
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
    const result = getDictionary(createDictionary(), 'en');
    expect(result.greeting.value).toBe('Hello World');
  });

  it('field.value returns the raw number', () => {
    const result = getDictionary(createDictionary(), 'en');
    expect(result.count.value).toBe(42);
  });

  it('field renders as a plain Fragment (no editor wrapper)', () => {
    const result = getDictionary(createDictionary(), 'en');
    // When editor is disabled the children passed to renderIntlayerNode is the
    // raw string, so the Proxy wraps a Fragment element.
    expect(getReactElement(result.greeting).type).toBe(Fragment);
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

  it('field.value still returns the raw string even when editor is enabled', () => {
    const result = getDictionary(createDictionary(), 'en');
    expect(result.greeting.value).toBe('Hello World');
  });

  it('field renders through the (mocked) editor wrapper', () => {
    const result = getDictionary(createDictionary(), 'en');
    // The children is now the EditedContentRenderer element, not a plain Fragment.
    expect(getReactElement(result.greeting).type).not.toBe(Fragment);
  });
});
