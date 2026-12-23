import { describe, expect, it, vi } from 'bun:test';
import { render } from '../../test/render';
import { IntlayerProviderContent } from './IntlayerProvider';
import { useLocale } from './useLocale';

vi.mock('@intlayer/config/built', () => ({
  editor: { enabled: false },
  internationalization: { defaultLocale: 'en', locales: ['en', 'fr'] },
}));

const setLocaleInStorage = vi.hoisted(() => vi.fn());

vi.mock('./useLocaleStorage', () => ({
  getLocaleInStorage: () => undefined,
  setLocaleInStorage,
}));

describe('useLocale', () => {
  it('notifies only the hook that initiated the switch', async () => {
    const navigate = vi.fn();
    const otherNavigate = vi.fn();
    const Switchers = () => {
      const { locale, setLocale } = useLocale({ onLocaleChange: navigate });
      useLocale({ onLocaleChange: otherNavigate });
      return (
        <button type="button" onClick={() => setLocale('fr')}>
          {locale()}
        </button>
      );
    };

    const { container } = render(() => (
      <IntlayerProviderContent locale="en">
        <Switchers />
      </IntlayerProviderContent>
    ));

    container.querySelector('button')?.click();
    await vi.waitFor(() => expect(container.textContent).toBe('fr'));
    expect(navigate).toHaveBeenCalledTimes(1);
    expect(navigate).toHaveBeenCalledWith('fr');
    expect(otherNavigate).not.toHaveBeenCalled();
  });

  it('writes no cookie when the provider disables them', async () => {
    const Switcher = () => {
      const { locale, setLocale } = useLocale();

      return (
        <button type="button" onClick={() => setLocale('fr')}>
          {locale()}
        </button>
      );
    };
    const { container } = render(() => (
      <IntlayerProviderContent locale="en" isCookieEnabled={false}>
        <Switcher />
      </IntlayerProviderContent>
    ));

    setLocaleInStorage.mockClear();
    container.querySelector('button')?.click();
    await vi.waitFor(() => expect(container.textContent).toBe('fr'));

    expect(
      setLocaleInStorage.mock.calls.map(([, isEnabled]) => isEnabled)
    ).not.toContain(true);
  });
});
