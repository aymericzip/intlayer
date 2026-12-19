// @vitest-environment node
import { describe, expect, it } from 'bun:test';
import type { i18n as I18nInstance } from 'i18next';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { IcuTransWithoutContext as UpstreamIcuTransWithoutContext } from 'react-i18next/IcuTransWithoutContext';
import { IcuTransWithoutContext } from './IcuTrans';

type IcuTransProps = Parameters<typeof IcuTransWithoutContext>[0];

/** A `t()` serving fixed translations with `{name}` interpolation. */
const createTranslate =
  (translations: Record<string, string>) =>
  (key: string, options: Record<string, unknown> = {}): string =>
    (translations[key] ?? key).replace(/\{(\w+)\}/g, (_match, name: string) =>
      String(options[name] ?? '')
    );

/** Minimal i18n instance upstream requires before using the `t` prop. */
const i18nStub = {
  options: {},
  t: (key: string) => key,
} as unknown as I18nInstance;

/** Renders the compat and the upstream component with the same props. */
const renderBoth = (props: IcuTransProps) => ({
  compat: renderToStaticMarkup(createElement(IcuTransWithoutContext, props)),
  upstream: renderToStaticMarkup(
    createElement(UpstreamIcuTransWithoutContext, { i18n: i18nStub, ...props })
  ),
});

describe('IcuTransWithoutContext', () => {
  it.each<[string, IcuTransProps]>([
    [
      'numbered tags',
      {
        i18nKey: 'welcome',
        defaultTranslation: 'Hello <0>{name}</0>!',
        content: [{ type: 'strong' }],
        values: { name: 'Ann' },
        t: createTranslate({ welcome: 'Hello <0>{name}</0>!' }) as never,
      },
    ],
    [
      'nested declarations',
      {
        i18nKey: 'cta',
        defaultTranslation: '',
        content: [
          {
            type: 'p',
            props: { children: [{ type: 'a', props: { href: '/x' } }] },
          },
        ],
        t: createTranslate({ cta: '<0>Click <1>here</1> now</0>' }) as never,
      },
    ],
    [
      'self-closing tags and declared children',
      {
        i18nKey: 'line',
        defaultTranslation: '',
        content: [{ type: 'br' }, { type: 'em', props: { children: 'kept' } }],
        t: createTranslate({ line: 'one<0/>two <1></1>' }) as never,
      },
    ],
    [
      'tags without declaration',
      {
        i18nKey: 'raw',
        defaultTranslation: '',
        content: [],
        t: createTranslate({ raw: 'a <3>b</3> c' }) as never,
      },
    ],
    [
      'named and attribute tags as text',
      {
        i18nKey: 'html',
        defaultTranslation: '',
        content: [{ type: 'i' }],
        t: createTranslate({
          html: '<b>x</b> <0 class="a">y</0> <0>z</0>',
        }) as never,
      },
    ],
    [
      'mismatched tags',
      {
        i18nKey: 'broken',
        defaultTranslation: '',
        content: [{ type: 'i' }, { type: 'b' }],
        t: createTranslate({ broken: '<0>a<1>b</0></1>' }) as never,
      },
    ],
    [
      'unclosed tags',
      {
        i18nKey: 'open',
        defaultTranslation: '',
        content: [{ type: 'i' }],
        t: createTranslate({ open: 'start <0>never closed' }) as never,
      },
    ],
    [
      'HTML entities',
      {
        i18nKey: 'entities',
        defaultTranslation: '',
        content: [],
        t: createTranslate({
          entities: 'Tom &amp; Jerry &#39;s &lt;3 &#x2F;',
        }) as never,
      },
    ],
  ])('renders %s like upstream', (_case, props) => {
    const { compat, upstream } = renderBoth(props);
    expect(compat).toBe(upstream);
  });

  it('falls back to defaultTranslation and escapes interpolated values', () => {
    const receivedOptions: Record<string, unknown>[] = [];
    const translate = (key: string, options: Record<string, unknown>) => {
      receivedOptions.push(options);
      return String(options.defaultValue ?? key);
    };

    const markup = renderToStaticMarkup(
      createElement(IcuTransWithoutContext, {
        i18nKey: 'missing',
        defaultTranslation: 'Fallback <0>text</0>',
        content: [{ type: 'b' }],
        values: { name: '<script>' },
        ns: 'common',
        t: translate as never,
      })
    );

    expect(markup).toBe('Fallback <b>text</b>');
    expect(receivedOptions[0]).toMatchObject({
      defaultValue: 'Fallback <0>text</0>',
      name: '<script>',
      interpolation: { escapeValue: true },
      ns: 'common',
    });
  });
});
