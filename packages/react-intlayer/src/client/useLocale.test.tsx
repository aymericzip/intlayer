import { describe, expect, it, vi } from 'bun:test';
import { act, render } from '@testing-library/react';

const setLocaleInStorage = vi.hoisted(() => vi.fn());

vi.mock('@intlayer/config/built', () => {
  const config = {
    analytics: { enabled: false },
    auth: {},
    editor: { enabled: false },
    internationalization: { defaultLocale: 'en', locales: ['en', 'fr'] },
    routing: {},
    studio: {},
  };
  return { ...config, default: config };
});
vi.mock('./useLocaleStorage', () => ({
  getLocaleInStorage: () => undefined,
  setLocaleInStorage,
}));

import { IntlayerProviderContent } from './IntlayerProvider';
import { useLocale } from './useLocale';

describe('useLocale', () => {
  it('writes no cookie when the provider disables them', () => {
    const Switcher = () => {
      const { locale, setLocale } = useLocale();

      return (
        <button type="button" onClick={() => setLocale('fr')}>
          {locale}
        </button>
      );
    };
    const { container } = render(
      <IntlayerProviderContent locale="en" isCookieEnabled={false}>
        <Switcher />
      </IntlayerProviderContent>
    );

    act(() => container.querySelector('button')?.click());

    expect(container.textContent).toBe('fr');
    expect(
      setLocaleInStorage.mock.calls.map(([, isEnabled]) => isEnabled)
    ).not.toContain(true);
  });
});
