import { describe, expect, it, vi } from 'bun:test';
import * as Solid from 'solid-js';
import { createSignal } from 'solid-js';
import { render } from '../../test/render';
import { isSolidTwo } from '../solidCompat';

const mockConfig = vi.hoisted(() => ({
  editor: { enabled: false },
  internationalization: { defaultLocale: 'en', locales: ['en', 'fr', 'de'] },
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

import {
  IntlayerProviderContent,
  useIntlayerContext,
} from './IntlayerProvider';

const flushUpdates = (): void => {
  if (isSolidTwo) (Solid as unknown as { flush: () => void }).flush();
};

describe('IntlayerProviderContent switch back', () => {
  it('sets the first locale again after the prop followed a switch', () => {
    const [localeProp, setLocaleProp] = createSignal('en');

    const Capture = () => {
      const { locale, setLocale } = useIntlayerContext();
      return (
        <button
          type="button"
          onClick={() => setLocale(locale() === 'en' ? 'fr' : 'en')}
        >
          {locale()}
        </button>
      );
    };

    const { container } = render(() => (
      <IntlayerProviderContent locale={localeProp()}>
        <Capture />
      </IntlayerProviderContent>
    ));

    // The switcher sets the locale, then the route hands it as the prop
    const button = container.querySelector('button');
    button?.click();
    flushUpdates();
    setLocaleProp('fr');
    flushUpdates();
    expect(button?.textContent).toBe('fr');

    button?.click();
    flushUpdates();
    expect(button?.textContent).toBe('en');
  });
});
