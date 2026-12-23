import { afterEach, describe, expect, it, vi } from 'bun:test';
import { isValidElement, type ReactElement } from 'react';

/** Shape of a React 19 production element: a plain, mutable object. */
type ProductionElement = {
  $$typeof: symbol;
  type: ReactElement['type'];
  key: string | null;
  ref: null;
  props: Record<string, unknown>;
};

// Tests run on the development runtime, whose elements are frozen. Production
// elements are plain objects: build those instead.
vi.mock('react/jsx-dev-runtime', async () => {
  const { Fragment } = await vi.importActual<typeof import('react')>('react');

  return {
    Fragment,
    jsxDEV: (
      type: ReactElement['type'],
      props: Record<string, unknown>,
      key?: string
    ): ProductionElement => ({
      $$typeof: Symbol.for('react.transitional.element'),
      type,
      key: key ?? null,
      ref: null,
      props,
    }),
  };
});

vi.mock('@intlayer/config/built', () => ({
  editor: { enabled: false },
  internationalization: { defaultLocale: 'en', locales: ['en'] },
}));

import { getReactElement } from '../test/getReactElement';
import { renderIntlayerNode } from './IntlayerNode';

describe('renderIntlayerNode – production elements', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('makes its own wrapper the node instead of copying it', () => {
    const getOwnPropertyDescriptors = vi.spyOn(
      Object,
      'getOwnPropertyDescriptors'
    );

    const node = renderIntlayerNode({ children: 'Hello', value: 'Hello' });
    // The test runner makes calls of its own: keep the ones copying an element
    const elementCopies = getOwnPropertyDescriptors.mock.calls.filter(
      ([copiedValue]) => isValidElement(copiedValue)
    );

    expect(elementCopies).toHaveLength(0);
    expect(isValidElement(node)).toBe(true);
    expect(getReactElement(node).props.children).toBe('Hello');
    expect(node.value).toBe('Hello');
  });

  it('behaves like its value', () => {
    const node = renderIntlayerNode({ children: 'Hello', value: 'Hello' });

    expect(node.toUpperCase()).toBe('HELLO');
    expect(node.length).toBe(5);
    expect(`${node}!`).toBe('Hello!');
    expect(Object.keys(node)).toEqual([
      '$$typeof',
      'type',
      'key',
      'ref',
      'props',
      'value',
    ]);
  });

  it('keeps additional members', () => {
    const render = () => 'rendered';
    const node = renderIntlayerNode({
      children: 'Hello',
      value: 'Hello',
      additionalProps: { use: render },
    });

    expect(node).toHaveProperty('use', render);
  });

  it('copies an element it was given, leaving it untouched', () => {
    const element: ProductionElement = {
      $$typeof: Symbol.for('react.transitional.element'),
      type: 'span',
      key: null,
      ref: null,
      props: { children: 'Hello' },
    };

    const node = renderIntlayerNode({ children: element, value: 'Hello' });

    expect(node).not.toBe(element);
    expect(getReactElement(node).type).toBe('span');
    expect(node.value).toBe('Hello');
    expect('value' in element).toBe(false);
    expect(Object.getPrototypeOf(element)).toBe(Object.prototype);
  });
});
