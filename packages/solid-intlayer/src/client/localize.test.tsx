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

vi.mock('./useLocaleStorage', () => ({
  localeInStorage: undefined,
  getLocaleInStorage: () => undefined,
  setLocaleInStorage: () => undefined,
}));

vi.mock('@intlayer/config/built', () => ({
  ...mockConfig,
  default: mockConfig,
}));

import type { LocalesValues } from '@intlayer/types/module_augmentation';
import { IntlayerClientContext } from './IntlayerProvider';
import { localize } from './localize';
import { useLocalizeHref } from './useLocalizeHref';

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
  locale: () => LocalesValues = () => 'fr'
) =>
  render(() => (
    <ClientContextProvider
      value={{ locale, setLocale: () => {}, isCookieEnabled: false }}
    >
      {children()}
    </ClientContextProvider>
  ));

describe('localize (Solid)', () => {
  it('localizes a component', () => {
    const LocalizedAnchor = localize(Anchor);
    const { container } = renderInLocale(() => (
      <LocalizedAnchor href="/about">About</LocalizedAnchor>
    ));

    expect(container.querySelector('a')?.getAttribute('href')).toBe(
      '/fr/about'
    );
  });

  it('localizes for the `locale` prop, without passing it down', () => {
    const LocalizedAnchor = localize(
      (props: AnchorProps & Record<string, unknown>) => (
        <a {...props}>{props.children}</a>
      )
    );
    const { container } = renderInLocale(() => (
      <LocalizedAnchor href="/about" locale="es">
        About
      </LocalizedAnchor>
    ));
    const anchor = container.querySelector('a');

    expect(anchor?.getAttribute('href')).toBe('/es/about');
    expect(anchor?.hasAttribute('locale')).toBe(false);
  });

  it('follows locale and prop changes', () => {
    const LocalizedAnchor = localize(Anchor);
    const [locale, setLocale] = createSignal<LocalesValues>('fr');
    const [href, setHref] = createSignal('/about');
    const { container } = renderInLocale(
      () => <LocalizedAnchor href={href()}>About</LocalizedAnchor>,
      locale
    );

    setLocale('en');
    flushUpdates();

    expect(container.querySelector('a')?.getAttribute('href')).toBe('/about');

    setHref('/contact');
    setLocale('es');
    flushUpdates();

    expect(container.querySelector('a')?.getAttribute('href')).toBe(
      '/es/contact'
    );
  });

  it('localizes the function a primitive returns, at call time', () => {
    const navigate = vi.fn();
    const useNavigate = localize(() => navigate);
    const [locale, setLocale] = createSignal<LocalesValues>('fr');
    let localizedNavigate: (path: string) => void = () => {};

    renderInLocale(() => {
      localizedNavigate = useNavigate();

      return null;
    }, locale);

    localizedNavigate('/about');
    setLocale('es');
    flushUpdates();
    localizedNavigate('/about');

    expect(navigate.mock.calls).toEqual([['/fr/about'], ['/es/about']]);
  });

  it('useLocalizeHref localizes for the current locale', () => {
    let localizeHref: (href: string) => string = (href) => href;

    renderInLocale(() => {
      localizeHref = useLocalizeHref();

      return null;
    });

    expect(localizeHref('/about')).toBe('/fr/about');
  });
});
