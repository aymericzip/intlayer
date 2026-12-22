import { describe, expect, it, vi } from 'bun:test';
import { render } from '../../test/render';
import { IntlayerProviderContent } from './IntlayerProvider';
import { useLocale } from './useLocale';

vi.mock('@intlayer/config/built', () => ({
  editor: { enabled: false },
  internationalization: { defaultLocale: 'en', locales: ['en', 'fr'] },
}));

vi.mock('./useLocaleStorage', () => ({
  getLocaleInStorage: () => undefined,
  setLocaleInStorage: () => undefined,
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
});
