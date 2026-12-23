// @vitest-environment node
import { describe, expect, it, vi } from 'bun:test';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import * as upstream from 'react-intl';

vi.mock('@intlayer/core/interpreter', async (importOriginal) => ({
  ...(await importOriginal<typeof import('@intlayer/core/interpreter')>()),
  getIntlayer: () => {
    throw new Error('not found');
  },
}));

const compat = await import('./index');

type DurationIntl = {
  formatDuration: (value: object, options?: object) => string;
  formatDurationToParts: (value: object, options?: object) => unknown[];
};

const DURATIONS: [object, object | undefined][] = [
  [{ hours: 1, minutes: 30 }, undefined],
  [{ hours: 1, minutes: 30 }, { style: 'long' }],
  [{ minutes: 5, seconds: 7 }, { style: 'digital' }],
  [{ days: 2 }, { style: 'narrow' }],
];

describe('formatDuration', () => {
  const hasDurationFormat =
    typeof (Intl as { DurationFormat?: unknown }).DurationFormat === 'function';

  it.runIf(hasDurationFormat).each(DURATIONS)(
    'formats %j %j like upstream',
    (value, options) => {
      const upstreamIntl = upstream.createIntl({
        locale: 'fr',
      }) as unknown as DurationIntl;
      const compatIntl = compat.createIntl({
        locale: 'fr',
      }) as unknown as DurationIntl;

      expect(compatIntl.formatDuration(value, options)).toBe(
        upstreamIntl.formatDuration(value, options)
      );
      expect(compatIntl.formatDurationToParts(value, options)).toEqual(
        upstreamIntl.formatDurationToParts(value, options)
      );
    }
  );

  it('reports a missing Intl.DurationFormat to onError and returns empty', () => {
    const intlWithDuration = Intl as { DurationFormat?: unknown };
    const original = intlWithDuration.DurationFormat;
    intlWithDuration.DurationFormat = undefined;
    const errors: Error[] = [];

    try {
      const intl = compat.createIntl({
        locale: 'en',
        onError: (error) => errors.push(error as Error),
      }) as unknown as DurationIntl;

      expect(intl.formatDuration({ hours: 1 })).toBe('');
      expect(intl.formatDurationToParts({ hours: 1 })).toEqual([]);
      expect(errors[0]?.message).toContain(
        'Intl.DurationFormat is not available'
      );
    } finally {
      intlWithDuration.DurationFormat = original;
    }
  });

  it('renders FormattedDuration and FormattedDurationParts', () => {
    if (!hasDurationFormat) return;
    const value = { hours: 2 };
    const expected = (
      compat.createIntl({ locale: 'en' }) as unknown as DurationIntl
    ).formatDuration(value);

    const markup = renderToStaticMarkup(
      createElement(
        compat.IntlProvider,
        { locale: 'en' },
        createElement(compat.FormattedDuration as never, { value }),
        ' | ',
        createElement(
          compat.FormattedDurationParts as never,
          { value },
          (parts: { value: string }[]) =>
            parts.map((part) => part.value).join('')
        )
      )
    );
    expect(markup).toBe(`${expected} | ${expected}`);
  });
});

describe('defaultRichTextElements', () => {
  it('applies default tag renderers under the call values', () => {
    const intl = compat.createIntl({
      locale: 'en',
      defaultRichTextElements: {
        b: (chunks) => createElement('strong', null, chunks),
      },
    });
    const render = (values?: Record<string, unknown>) =>
      renderToStaticMarkup(
        createElement(
          'p',
          null,
          intl.formatMessage(
            { id: 'missing', defaultMessage: 'Hi <b>{name}</b>' },
            { name: 'Ann', ...values } as never
          ) as never
        )
      );

    expect(render()).toBe('<p>Hi <strong>Ann</strong></p>');
    expect(
      render({
        b: (chunks: unknown) => createElement('em', null, chunks as never),
      })
    ).toBe('<p>Hi <em>Ann</em></p>');
    expect(intl.defaultRichTextElements).toHaveProperty('b');
  });
});

describe('errors', () => {
  it.each([
    ['UnsupportedFormatterError', ['no formatter', new Error('cause')]],
    ['InvalidConfigError', ['bad config']],
    ['MissingDataError', ['no data']],
    [
      'MessageFormatError',
      ['bad message', 'fr', { id: 'a', defaultMessage: 'A' }],
    ],
    ['MissingTranslationError', [{ id: 'a', defaultMessage: 'A' }, 'fr']],
    ['MissingTranslationError', [{ id: 'b' }, 'de']],
  ] as const)('builds %s like upstream', (name, args) => {
    const Compat = compat[name] as unknown as new (...a: unknown[]) => Error & {
      code: string;
    };
    const Upstream = upstream[name] as unknown as new (
      ...a: unknown[]
    ) => Error & { code: string };
    const compatError = new Compat(...args);
    const upstreamError = new Upstream(...args);

    // The stack embedded from a cause differs per construction site.
    const withoutStack = (message: string) => message.split('\n    at ')[0];
    expect(withoutStack(compatError.message)).toBe(
      withoutStack(upstreamError.message)
    );
    expect(compatError.code).toBe(upstreamError.code);
    expect(compatError).toBeInstanceOf(compat.ReactIntlError);
  });

  it('exposes the same error codes', () => {
    expect({ ...compat.ReactIntlErrorCode }).toEqual({
      ...upstream.ReactIntlErrorCode,
    });
  });
});
