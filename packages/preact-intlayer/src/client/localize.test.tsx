import { afterEach, beforeEach, describe, expect, it, vi } from 'bun:test';
import { Component, type ComponentChildren, render } from 'preact';
import { forwardRef } from 'preact/compat';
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

vi.mock('./useLocaleStorage', () => ({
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

import { IntlayerClientContext } from './IntlayerProvider';
import { localize } from './localize';

type AnchorProps = { href: string; children?: ComponentChildren };

const Anchor = ({ href, children }: AnchorProps) => (
  <a href={href}>{children}</a>
);

describe('localize (Preact)', () => {
  let container: HTMLDivElement;

  beforeEach(() => {
    container = document.createElement('div');
  });

  afterEach(() => {
    render(null, container);
  });

  const renderInLocale = (children: ComponentChildren, locale = 'fr') =>
    act(() => {
      render(
        <IntlayerClientContext.Provider value={{ locale, setLocale: () => {} }}>
          {children}
        </IntlayerClientContext.Provider>,
        container
      );
    });

  const getHref = () => container.querySelector('a')?.getAttribute('href');

  it('localizes a function component', () => {
    const LocalizedAnchor = localize(Anchor);

    renderInLocale(<LocalizedAnchor href="/about">About</LocalizedAnchor>);

    expect(getHref()).toBe('/fr/about');
  });

  it('localizes for the `locale` prop, without passing it down', () => {
    const LocalizedAnchor = localize(
      (props: AnchorProps & Record<string, unknown>) => (
        <a {...props}>{props.children}</a>
      )
    );

    renderInLocale(
      <LocalizedAnchor href="/fr/about" locale="es">
        About
      </LocalizedAnchor>
    );

    expect(getHref()).toBe('/es/about');
    expect(container.querySelector('a')?.hasAttribute('locale')).toBe(false);
  });

  it('follows locale changes', () => {
    const LocalizedAnchor = localize(Anchor);

    renderInLocale(<LocalizedAnchor href="/about">About</LocalizedAnchor>);
    renderInLocale(
      <LocalizedAnchor href="/about">About</LocalizedAnchor>,
      'es'
    );

    expect(getHref()).toBe('/es/about');
  });

  it('localizes a compat forwardRef component', () => {
    const LocalizedAnchor = localize(
      forwardRef<HTMLAnchorElement, AnchorProps>(({ href, children }, ref) => (
        <a href={href} ref={ref}>
          {children}
        </a>
      ))
    );

    renderInLocale(<LocalizedAnchor href="/about">About</LocalizedAnchor>);

    expect(getHref()).toBe('/fr/about');
  });

  it('localizes a class component', () => {
    class ClassAnchor extends Component<AnchorProps> {
      render() {
        return <a href={this.props.href}>{this.props.children}</a>;
      }
    }
    const LocalizedAnchor = localize(ClassAnchor);

    renderInLocale(<LocalizedAnchor href="/about">About</LocalizedAnchor>);

    expect(getHref()).toBe('/fr/about');
  });

  it('localizes the function a hook returns', () => {
    const navigate = vi.fn();
    const useNavigate = localize(() => navigate);

    const NavigateOnRender = () => {
      useNavigate()('/about');

      return null;
    };

    renderInLocale(<NavigateOnRender />);

    expect(navigate).toHaveBeenCalledWith('/fr/about');
  });
});
