import { afterEach, describe, expect, it, vi } from 'bun:test';
import type { QualifiedDictionaryGroup } from '@intlayer/types/dictionary';
import { act, renderHook } from '@testing-library/react';
import type { FC, PropsWithChildren } from 'react';
import { hydrateRoot } from 'react-dom/client';
import { renderToString } from 'react-dom/server';

vi.hoisted(() => {
  process.env.INTLAYER_NODE_TYPE_MARKDOWN = 'false';
  process.env.INTLAYER_NODE_TYPE_HTML = 'false';
});

// ---------------------------------------------------------------------------
// Mocks – must be declared before any imports that transitively load them.
// ---------------------------------------------------------------------------

const mockConfig = vi.hoisted(() => ({
  editor: { enabled: false },
  internationalization: { defaultLocale: 'en', locales: ['en', 'fr'] },
}));

// The provider reads persisted locale at module scope; the variant resolution
// under test is independent of it, so it is stubbed out entirely.
vi.mock('./useLocaleStorage', () => ({
  localeInStorage: undefined,
  getLocaleInStorage: () => undefined,
  setLocaleInStorage: () => undefined,
}));

vi.mock('@intlayer/config/built', () => ({
  ...mockConfig,
  default: mockConfig,
}));

vi.mock('../editor', () => ({
  ContentSelector: ({ children }: any) => children,
}));

vi.mock('../editor/useEditedContentRenderer', () => ({
  EditedContentRenderer: ({ children }: any) => children,
}));

vi.mock('../editor/EditorProvider', () => ({
  EditorProvider: () => null,
}));

vi.mock('../analytics/AnalyticsProvider', () => ({
  AnalyticsProvider: () => null,
}));

const flagEntry = vi.hoisted(() => ({
  values: { 'checkout-copy': 'default' } as Record<string, unknown>,
  definitions: {} as Record<string, unknown>,
}));

vi.mock('@intlayer/entry/flags', () => ({
  getFlags: () => flagEntry.values,
  getFlagDefinitions: () => flagEntry.definitions,
}));

// Imported after mocks so that plugin modules pick up the mocked config.
import { evaluateFlag } from '@intlayer/core/flags';
import { IntlayerProviderContent } from './IntlayerProvider';
import { useDictionary } from './useDictionary';

const ctaGroup = {
  key: 'checkout-cta',
  qualifierTypes: ['variant'],
  content: {
    default: { title: 'Checkout' },
    urgent: { title: 'Last items, checkout now' },
    school1: { title: 'School checkout' },
  },
} satisfies QualifiedDictionaryGroup;

const readTitle = (
  providerProps: Parameters<typeof IntlayerProviderContent>[0],
  selector?: any
): string => {
  const Wrapper: FC<PropsWithChildren> = ({ children }) => (
    <IntlayerProviderContent {...providerProps}>
      {children}
    </IntlayerProviderContent>
  );
  const { result } = renderHook(
    () => useDictionary(ctaGroup as any, selector),
    { wrapper: Wrapper }
  );

  return String((result.current as unknown as { title: unknown }).title);
};

describe('content driven by a feature flag', () => {
  afterEach(() => {
    flagEntry.values = { 'checkout-copy': 'default' };
    flagEntry.definitions = {};
  });

  it('serves the variant named by the flag value', () => {
    flagEntry.values = { 'checkout-copy': 'urgent' };
    flagEntry.definitions = {
      'checkout-copy': { content: { dictionaries: ['checkout-cta'] } },
    };

    expect(readTitle({ locale: 'en' })).toBe('Last items, checkout now');
  });

  it('serves the default entry for the value `default`', () => {
    flagEntry.definitions = {
      'checkout-copy': { content: { dictionaries: ['checkout-cta'] } },
    };

    expect(readTitle({ locale: 'en' })).toBe('Checkout');
  });

  it('follows a rule on the provider locale', () => {
    flagEntry.definitions = {
      'checkout-copy': {
        content: { dictionaries: ['checkout-cta'] },
        rules: [{ kind: 'target', when: { locales: ['fr'] }, value: 'urgent' }],
      },
    };

    expect(readTitle({ locale: 'fr' })).toBe('Last items, checkout now');
    expect(readTitle({ locale: 'en' })).toBe('Checkout');
  });

  it('serves the arm of the visitor in an experiment', () => {
    const definition = {
      content: { dictionaries: ['checkout-cta'] },
      rules: [
        {
          kind: 'experiment' as const,
          experiment: 'copy-test',
          arms: [{ value: 'default' }, { value: 'urgent' }],
        },
      ],
    };
    flagEntry.definitions = { 'checkout-copy': definition };

    const visitorId = document.cookie.match(/INTLAYER_VISITOR=([^;]+)/)?.[1];
    const title = readTitle({ locale: 'en' });
    const visitorCookie = document.cookie.match(
      /INTLAYER_VISITOR=([^;]+)/
    )?.[1];

    expect(visitorId ?? visitorCookie).toBeTruthy();

    const { value } = evaluateFlag('checkout-copy', 'default', definition, {
      visitorId: decodeURIComponent(visitorCookie ?? ''),
    });

    expect(title).toBe(
      value === 'urgent' ? 'Last items, checkout now' : 'Checkout'
    );
  });

  it('lets a call-site variant win, and keeps the provider chain as fallback', () => {
    flagEntry.values = { 'checkout-copy': 'missing' };
    flagEntry.definitions = {
      'checkout-copy': { content: { dictionaries: ['checkout-cta'] } },
    };

    expect(readTitle({ locale: 'en' }, { variant: 'school1' })).toBe(
      'School checkout'
    );
    expect(readTitle({ locale: 'en', variant: 'school1' })).toBe(
      'School checkout'
    );
  });

  it('hydrates with the server variant, then serves the visitor one', async () => {
    flagEntry.definitions = {
      'checkout-copy': {
        content: { dictionaries: ['checkout-cta'] },
        // Every visitor of the page; the server render knows no visitor
        rules: [{ kind: 'rollout', percentage: 100, value: 'urgent' }],
      },
    };

    const Title = () => {
      const { title } = useDictionary(ctaGroup as any) as any;
      return <h1>{String(title)}</h1>;
    };
    const App = () => (
      <IntlayerProviderContent locale="en">
        <Title />
      </IntlayerProviderContent>
    );

    const container = document.createElement('div');
    container.innerHTML = renderToString(<App />);

    expect(container.textContent).toBe('Checkout');

    const onRecoverableError = vi.fn();

    await act(async () => {
      hydrateRoot(container, <App />, { onRecoverableError });
    });

    expect(onRecoverableError).not.toHaveBeenCalled();
    expect(container.textContent).toBe('Last items, checkout now');
  });
});
