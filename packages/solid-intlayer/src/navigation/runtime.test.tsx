import { describe, expect, it, vi } from 'bun:test';
import * as Solid from 'solid-js';
import { createSignal } from 'solid-js';
import { render } from '../../test/render';
import { getContextProvider, isSolidTwo } from '../solidCompat';

const mockConfig = vi.hoisted(() => ({
  editor: { enabled: false },
  internationalization: { defaultLocale: 'en', locales: ['en', 'fr', 'es'] },
  routing: { mode: 'prefix-no-default' },
}));

vi.mock('../client/useLocaleStorage', () => ({
  localeInStorage: undefined,
  getLocaleInStorage: () => undefined,
  setLocaleInStorage: () => undefined,
}));

vi.mock('@intlayer/config/built', () => ({
  ...mockConfig,
  default: mockConfig,
}));

import type { LocalesValues } from '@intlayer/types/module_augmentation';
import { IntlayerClientContext } from '../client/IntlayerProvider';
import { localizeComponent, localizeHook } from './runtime';

/** Applies pending writes now: Solid 2 batches them until the next flush. */
const flushUpdates = (): void => {
  if (isSolidTwo) (Solid as unknown as { flush: () => void }).flush();
};

const ClientContextProvider = getContextProvider(IntlayerClientContext);

type AnchorProps = { href: string; children?: string };

/** Reads its props lazily, as Solid components do. */
const Anchor = (props: AnchorProps) => (
  <a href={props.href}>{props.children}</a>
);

const renderInLocale = (
  children: () => import('@solidjs/web').JSX.Element,
  locale: () => LocalesValues
) =>
  render(() => (
    <ClientContextProvider
      value={{ locale, setLocale: () => {}, isCookieEnabled: false }}
    >
      {children()}
    </ClientContextProvider>
  ));

describe('navigation runtime (Solid)', () => {
  it('localizes a link component, following the locale', () => {
    const [locale, setLocale] = createSignal<LocalesValues>('fr');
    const LocalizedAnchor = localizeComponent(Anchor);
    const { container } = renderInLocale(
      () => <LocalizedAnchor href="/about">About</LocalizedAnchor>,
      locale
    );
    const getHref = () => container.querySelector('a')?.getAttribute('href');

    expect(getHref()).toBe('/fr/about');

    setLocale('es');
    flushUpdates();

    expect(getHref()).toBe('/es/about');
  });

  it('localizes the navigate function of a hook', () => {
    const navigate = vi.fn();
    const useNavigate = localizeHook(() => navigate);

    const Page = () => {
      useNavigate()('/about', { replace: true });

      return null;
    };

    renderInLocale(
      () => <Page />,
      () => 'fr'
    );

    expect(navigate).toHaveBeenCalledWith('/fr/about', { replace: true });
  });
});
