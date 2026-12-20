import { afterEach, beforeEach, describe, expect, it, vi } from 'bun:test';
import { type ComponentChildren, render } from 'preact';
import { act } from 'preact/test-utils';

// `prefix-no-default` keeps English unprefixed
const mockConfig = vi.hoisted(() => ({
  editor: { enabled: false },
  internationalization: { defaultLocale: 'en', locales: ['en', 'fr', 'es'] },
  routing: { mode: 'prefix-no-default' },
}));

vi.mock('@intlayer/config/built', () => ({
  ...mockConfig,
  default: mockConfig,
}));

vi.mock('../client/useLocaleStorage', () => ({
  localeInStorage: undefined,
  getLocaleInStorage: () => undefined,
  setLocaleInStorage: () => undefined,
}));

vi.mock('../editor/EditorProvider', () => ({
  EditorProvider: () => null,
}));

vi.mock('../analytics/AnalyticsProvider', () => ({
  AnalyticsProvider: () => null,
}));

import { IntlayerClientContext } from '../client/IntlayerProvider';
import { localizeComponent, localizeHook } from './runtime';

type AnchorProps = { href: string; children?: ComponentChildren };

const Anchor = ({ href, children }: AnchorProps) => (
  <a href={href}>{children}</a>
);

describe('navigation runtime (Preact)', () => {
  let container: HTMLDivElement;

  beforeEach(() => {
    container = document.createElement('div');
  });

  afterEach(() => {
    render(null, container);
  });

  const renderInLocale = (children: ComponentChildren) =>
    act(() => {
      render(
        <IntlayerClientContext.Provider
          value={{ locale: 'fr', setLocale: () => {} }}
        >
          {children}
        </IntlayerClientContext.Provider>,
        container
      );
    });

  it('localizes a link component', () => {
    const LocalizedAnchor = localizeComponent(Anchor);

    renderInLocale(<LocalizedAnchor href="/about">About</LocalizedAnchor>);

    expect(container.querySelector('a')?.getAttribute('href')).toBe(
      '/fr/about'
    );
  });

  it('localizes the route() of useLocation', () => {
    const route = vi.fn();
    const useLocation = localizeHook(() => ({ path: '/fr', route }));

    const Page = () => {
      useLocation().route('/about');

      return null;
    };

    renderInLocale(<Page />);

    expect(route).toHaveBeenCalledWith('/fr/about');
  });
});
