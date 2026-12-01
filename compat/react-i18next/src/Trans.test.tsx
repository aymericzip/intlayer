// oxlint-disable react/jsx-key, jsx-a11y/anchor-has-content, jsx-a11y/control-has-associated-label -- element arrays stand in for JSX children
import i18next from 'i18next';
import type { ReactElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import * as upstream from 'react-i18next';
import { describe, expect, it, vi } from 'vitest';

// Every `@intlayer/config/built` export: `useLocale` (react-intlayer) reads
// several of them
const mockConfig = vi.hoisted(() => ({
  internationalization: { defaultLocale: 'en', locales: ['en', 'fr'] },
  routing: { mode: 'prefix-no-default', storage: [], basePath: '' },
  editor: { enabled: false },
  analytics: {},
  dictionary: {},
  content: {},
  system: {},
  log: { mode: 'disabled' },
  ai: {},
  build: {},
  compiler: {},
  schemas: {},
  plugins: [],
}));

vi.mock('@intlayer/config/built', () => ({
  ...mockConfig,
  default: mockConfig,
}));

/** Served to react-i18next as resources and to the compat as a dictionary. */
const messages = vi.hoisted(() => ({
  welcome: 'Welcome, {{name}}!',
  docs: 'Hi {{name}}, see <0>docs</0>.',
  nested: 'Hello <1>dear <1>{{name}}</1></1>!',
  nestedComponents: 'A <0>b <1>c</1></0> d',
  named: 'A <bold>b <italic>c</italic></bold>',
  items_one: 'One <1>item</1>',
  items_other: '{{count}} <1>items</1>',
  existing: 'Translated <1>link</1> and <3>more</3>',
  bold: 'Hello <bold>{{name}}</bold>',
  basic: 'Line<br/>two <strong>bold</strong>',
}));

const registry = vi.hoisted(
  () => ({ translation: messages }) as Record<string, unknown>
);

// Plain functions, not `vi.fn`: this package's vitest config resets mocks
// before each test.
vi.mock('@intlayer/dictionaries-entry', () => ({
  getDictionaries: () => registry,
}));

vi.mock('@intlayer/core/interpreter', async (importOriginal) => ({
  ...(await importOriginal<typeof import('@intlayer/core/interpreter')>()),
  getIntlayer: (namespace: string) => registry[namespace],
}));

import { Trans } from './Trans';

const upstreamInstance = i18next.createInstance();
upstreamInstance.use(upstream.initReactI18next);
await upstreamInstance.init({
  lng: 'en',
  resources: { en: { translation: messages } },
  initAsync: false,
});

type TransTestProps = Record<string, unknown>;

const renderUpstream = (props: TransTestProps): string =>
  renderToStaticMarkup(
    <upstream.I18nextProvider i18n={upstreamInstance}>
      <upstream.Trans {...(props as never)} />
    </upstream.I18nextProvider>
  );

const renderCompat = (props: TransTestProps): string =>
  renderToStaticMarkup((<Trans {...(props as never)} />) as ReactElement);

const MARKUP_NAME = '<style>body{display:none}</style>';

describe('Trans parity with react-i18next', () => {
  it.each<[string, TransTestProps]>([
    ['a markup value', { i18nKey: 'welcome', values: { name: MARKUP_NAME } }],
    ['a void-tag value', { i18nKey: 'welcome', values: { name: 'a<br/>b' } }],
    ['an ampersand value', { i18nKey: 'welcome', values: { name: 'a & b' } }],
    [
      'a value shaped like a numbered tag',
      {
        i18nKey: 'docs',
        values: { name: '<0>evil</0>' },
        components: [<a href="/guide" />],
      },
    ],
    [
      'a markup value inside a named component',
      {
        i18nKey: 'bold',
        values: { name: '<i>x</i>' },
        components: { bold: <strong /> },
      },
    ],
    [
      'numbered tags nested in the children',
      {
        i18nKey: 'nested',
        values: { name: 'John' },
        children: [
          'Hello ',
          <b>
            dear <i>name</i>
          </b>,
          '!',
        ],
      },
    ],
    [
      'numbered tags nested in a components array',
      { i18nKey: 'nestedComponents', components: [<b />, <i />] },
    ],
    [
      'named tags nested in a components object',
      { i18nKey: 'named', components: { bold: <b />, italic: <i /> } },
    ],
    [
      'a plural (one)',
      { i18nKey: 'items', count: 1, children: ['x', <b>y</b>] },
    ],
    [
      'a plural (other)',
      { i18nKey: 'items', count: 3, children: ['x', <b>y</b>] },
    ],
    [
      'an existing key with children',
      {
        i18nKey: 'existing',
        children: ['a', <a href="/x">link</a>, 'b', <em>more</em>],
      },
    ],
    ['basic HTML in the translation', { i18nKey: 'basic' }],
    [
      'children as the default of a missing key',
      { i18nKey: 'missing', children: ['Hello ', <b>world</b>, '!'] },
    ],
    [
      'interpolated children as the default',
      {
        i18nKey: 'missing',
        values: { name: 'John' },
        children: ['Hello ', <span className="x">{'{{name}}'}</span>, '!'],
      },
    ],
    [
      'basic HTML children as the default',
      {
        i18nKey: 'missing',
        children: ['Line', <br />, <strong>bold</strong>],
      },
    ],
    [
      'an interpolation object child',
      { i18nKey: 'missing', children: ['Hi ', { name: 'Ann' }, '.'] },
    ],
    [
      'a markup interpolation object child',
      { i18nKey: 'missing', children: ['Hi ', { name: '<b>x</b>' }] },
    ],
    [
      'nested children as the default',
      {
        i18nKey: 'missing',
        children: [
          'A ',
          <b>
            b <i>c</i> d
          </b>,
        ],
      },
    ],
    ['a missing key without children', { i18nKey: 'missing' }],
    [
      '`defaults` over a missing key',
      {
        i18nKey: 'missing',
        defaults: 'Def <0>x</0> {{name}}',
        values: { name: 'Z' },
        components: [<u />],
      },
    ],
    [
      'children as the key without `i18nKey`',
      { children: ['Plain ', <b>{'{{name}}'}</b>], values: { name: 'Q' } },
    ],
  ])('renders %s like react-i18next', (_label, props) => {
    expect(renderCompat(props)).toBe(renderUpstream(props));
  });
});

describe('Trans value safety', () => {
  it('renders a markup value as text', () => {
    expect(
      renderCompat({ i18nKey: 'welcome', values: { name: MARKUP_NAME } })
    ).toBe('Welcome, &lt;style&gt;body{display:none}&lt;/style&gt;!');
  });

  it('renders tag-shaped text children as text', () => {
    // react-i18next maps `<0>` here onto the first child; text is safer
    expect(
      renderCompat({
        i18nKey: 'missing',
        children: ['Hi ', '<0>evil</0>', <b>ok</b>],
      })
    ).toBe('Hi &lt;0&gt;evil&lt;/0&gt;<b>ok</b>');
  });
});
