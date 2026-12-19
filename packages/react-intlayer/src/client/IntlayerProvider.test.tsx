import { describe, expect, it, vi } from 'bun:test';
import { act, render } from '@testing-library/react';
import { type FC, memo } from 'react';

const mockConfig = vi.hoisted(() => ({
  editor: { enabled: false },
  internationalization: { defaultLocale: 'en', locales: ['en', 'fr', 'es'] },
}));

vi.mock('./useLocaleStorage', () => ({
  localeInStorage: undefined,
  getLocaleInStorage: () => undefined,
  setLocaleInStorage: () => undefined,
}));

vi.mock('@intlayer/config/built', () => ({
  ...mockConfig,
  default: mockConfig,
}));

vi.mock('../editor/EditorProvider', () => ({
  EditorProvider: () => null,
}));

vi.mock('../analytics/AnalyticsProvider', () => ({
  AnalyticsProvider: () => null,
}));

import {
  IntlayerProviderContent,
  useIntlayerContext,
} from './IntlayerProvider';

/**
 * Consumer that records the locale of every render it goes through.
 *
 * @param useContextValue - The context hook of the provider module under test.
 */
const createLocaleRecorder = (
  useContextValue: typeof useIntlayerContext = useIntlayerContext
) => {
  const renderedLocales: string[] = [];
  let setLocaleFromContext: (locale: string) => void = () => undefined;

  const LocaleRecorder: FC = () => {
    const { locale, setLocale } = useContextValue();
    renderedLocales.push(String(locale));
    setLocaleFromContext = setLocale;
    return null;
  };

  return {
    LocaleRecorder: memo(LocaleRecorder),
    renderedLocales,
    setLocale: (locale: string) => setLocaleFromContext(locale),
  };
};

describe('IntlayerProviderContent', () => {
  it('renders consumers once with the new locale when the prop changes', () => {
    const { LocaleRecorder, renderedLocales } = createLocaleRecorder();

    const { rerender } = render(
      <IntlayerProviderContent locale="en">
        <LocaleRecorder />
      </IntlayerProviderContent>
    );
    renderedLocales.length = 0;

    rerender(
      <IntlayerProviderContent locale="fr">
        <LocaleRecorder />
      </IntlayerProviderContent>
    );

    expect(renderedLocales).toEqual(['fr']);
  });

  it('does not re-render memoized consumers when nothing changed', () => {
    const { LocaleRecorder, renderedLocales } = createLocaleRecorder();
    const consumer = <LocaleRecorder />;

    const { rerender } = render(
      <IntlayerProviderContent locale="en">{consumer}</IntlayerProviderContent>
    );
    renderedLocales.length = 0;

    rerender(
      <IntlayerProviderContent locale="en">{consumer}</IntlayerProviderContent>
    );

    expect(renderedLocales).toEqual([]);
  });

  it('keeps a locale set through the context until the prop changes', () => {
    const { LocaleRecorder, renderedLocales, setLocale } =
      createLocaleRecorder();

    const { rerender } = render(
      <IntlayerProviderContent locale="en">
        <LocaleRecorder />
      </IntlayerProviderContent>
    );

    act(() => setLocale('es'));
    expect(renderedLocales.at(-1)).toBe('es');

    rerender(
      <IntlayerProviderContent locale="en">
        <LocaleRecorder />
      </IntlayerProviderContent>
    );
    expect(renderedLocales.at(-1)).toBe('es');

    rerender(
      <IntlayerProviderContent locale="fr">
        <LocaleRecorder />
      </IntlayerProviderContent>
    );
    expect(renderedLocales.at(-1)).toBe('fr');
  });
});

/** APIs React 16 and 17 do not export. */
const REACT_18_ONLY_APIS = ['useDeferredValue', 'startTransition'];

/** `react` as loaded at runtime: its CommonJS exports, also under `default`. */
type ReactModule = typeof import('react') & {
  default: typeof import('react');
};

const withoutReact18Apis = <T extends object>(module: T): T =>
  Object.fromEntries(
    Object.entries(module).filter(
      ([name]) => !REACT_18_ONLY_APIS.includes(name)
    )
  ) as T;

describe('IntlayerProviderContent on React < 18', () => {
  it('switches the locale without useDeferredValue and startTransition', async () => {
    vi.resetModules();
    vi.doMock('react', async (importOriginal) => {
      const react = await importOriginal<ReactModule>();

      return {
        ...withoutReact18Apis(react),
        default: withoutReact18Apis(react.default),
      };
    });

    const { default: mockedReact } = await import('react');
    expect(mockedReact.useDeferredValue).toBeUndefined();

    const legacyProvider = await import('./IntlayerProvider');
    const { LocaleRecorder, renderedLocales, setLocale } = createLocaleRecorder(
      legacyProvider.useIntlayerContext
    );
    const { IntlayerProviderContent: LegacyProviderContent } = legacyProvider;

    const { rerender } = render(
      <LegacyProviderContent locale="en">
        <LocaleRecorder />
      </LegacyProviderContent>
    );
    expect(renderedLocales.at(-1)).toBe('en');

    rerender(
      <LegacyProviderContent locale="fr">
        <LocaleRecorder />
      </LegacyProviderContent>
    );
    expect(renderedLocales.at(-1)).toBe('fr');

    act(() => setLocale('es'));
    expect(renderedLocales.at(-1)).toBe('es');

    vi.doUnmock('react');
  });
});
