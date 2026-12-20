import { describe, expect, it, vi } from 'bun:test';
import { act, render, renderHook, screen } from '@testing-library/react';
import {
  Component,
  createRef,
  forwardRef,
  lazy,
  memo,
  type ReactNode,
  Suspense,
} from 'react';

// The default routing mode, `prefix-no-default`, keeps English unprefixed
const mockConfig = vi.hoisted(() => ({
  editor: { enabled: false },
  internationalization: { defaultLocale: 'en', locales: ['en', 'fr', 'es'] },
}));

vi.mock('@intlayer/config/built', async (importOriginal) => {
  const original = await importOriginal<Record<string, unknown>>();

  return {
    ...original,
    ...mockConfig,
    default: { ...original, ...mockConfig },
  };
});

import { createLocaleWrapper } from '../../test/localizedRouting';
import { localize } from './localize';
import { useLocalizeHref } from './useLocalizeHref';

type AnchorProps = { href: string; children?: ReactNode };

const Anchor = ({ href, children }: AnchorProps) => (
  <a href={href}>{children}</a>
);

const renderInLocale = (element: ReactNode, locale = 'fr') => {
  const Wrapper = createLocaleWrapper(locale);

  return render(<Wrapper>{element}</Wrapper>);
};

const getHref = (text: string) => screen.getByText(text).getAttribute('href');

describe('localize (React)', () => {
  describe('components', () => {
    it('localizes a function component', () => {
      const LocalizedAnchor = localize(Anchor);

      renderInLocale(<LocalizedAnchor href="/about">About</LocalizedAnchor>);

      expect(getHref('About')).toBe('/fr/about');
    });

    it('localizes for the `locale` prop', () => {
      const LocalizedAnchor = localize(Anchor);

      renderInLocale(
        <LocalizedAnchor href="/about" locale="es">
          About
        </LocalizedAnchor>
      );

      expect(getHref('About')).toBe('/es/about');
    });

    it('keeps relative and external destinations', () => {
      const LocalizedAnchor = localize(Anchor);

      renderInLocale(
        <>
          <LocalizedAnchor href="#faq">FAQ</LocalizedAnchor>
          <LocalizedAnchor href="https://github.com">GitHub</LocalizedAnchor>
        </>
      );

      expect(getHref('FAQ')).toBe('#faq');
      expect(getHref('GitHub')).toBe('https://github.com');
    });

    it('follows locale changes', () => {
      const LocalizedAnchor = localize(Anchor);
      const { rerender } = renderInLocale(
        <LocalizedAnchor href="/about">About</LocalizedAnchor>
      );
      const SpanishWrapper = createLocaleWrapper('es');

      rerender(
        <SpanishWrapper>
          <LocalizedAnchor href="/about">About</LocalizedAnchor>
        </SpanishWrapper>
      );

      expect(getHref('About')).toBe('/es/about');
    });

    it('localizes a forwardRef component and forwards the ref', () => {
      const ForwardedAnchor = forwardRef<HTMLAnchorElement, AnchorProps>(
        ({ href, children }, ref) => (
          <a href={href} ref={ref}>
            {children}
          </a>
        )
      );
      const LocalizedAnchor = localize(ForwardedAnchor);
      const ref = createRef<HTMLAnchorElement>();

      renderInLocale(
        <LocalizedAnchor href="/about" ref={ref}>
          About
        </LocalizedAnchor>
      );

      expect(getHref('About')).toBe('/fr/about');
      expect(ref.current?.tagName).toBe('A');
    });

    it('localizes a memo component', () => {
      const LocalizedAnchor = localize(memo(Anchor));

      renderInLocale(<LocalizedAnchor href="/about">About</LocalizedAnchor>);

      expect(getHref('About')).toBe('/fr/about');
    });

    it('localizes a class component', () => {
      class ClassAnchor extends Component<AnchorProps> {
        render() {
          return <a href={this.props.href}>{this.props.children}</a>;
        }
      }
      const LocalizedAnchor = localize(ClassAnchor);

      renderInLocale(<LocalizedAnchor href="/about">About</LocalizedAnchor>);

      expect(getHref('About')).toBe('/fr/about');
    });

    it('localizes a lazy component', async () => {
      const LocalizedAnchor = localize(lazy(async () => ({ default: Anchor })));

      await act(async () => {
        renderInLocale(
          <Suspense fallback="Loading">
            <LocalizedAnchor href="/about">About</LocalizedAnchor>
          </Suspense>
        );
      });

      expect(getHref('About')).toBe('/fr/about');
    });

    it('applies a custom mapper', () => {
      const LocalizedAnchor = localize(Anchor, (props, { localizeHref }) => ({
        ...(props as AnchorProps),
        href: localizeHref(`/docs${(props as AnchorProps).href}`),
      }));

      renderInLocale(<LocalizedAnchor href="/intro">Intro</LocalizedAnchor>);

      expect(getHref('Intro')).toBe('/fr/docs/intro');
    });
  });

  describe('hooks', () => {
    const navigate = vi.fn();
    const useRouterNavigate = () => navigate;

    it('localizes the function a hook returns', () => {
      const useNavigate = localize(useRouterNavigate);
      const { result } = renderHook(() => useNavigate(), {
        wrapper: createLocaleWrapper('fr'),
      });

      result.current('/about');

      expect(navigate).toHaveBeenCalledWith('/fr/about');
    });

    it('keeps the returned function stable while the locale is', () => {
      const useNavigate = localize(useRouterNavigate);
      const { result, rerender } = renderHook(() => useNavigate(), {
        wrapper: createLocaleWrapper('fr'),
      });
      const firstNavigate = result.current;

      rerender();

      expect(result.current).toBe(firstNavigate);
    });

    it('localizes the methods of a returned router', () => {
      const push = vi.fn();
      const router = { push, back: vi.fn() };
      const useRouter = localize(() => router);
      const { result } = renderHook(() => useRouter(), {
        wrapper: createLocaleWrapper('fr'),
      });

      result.current.push('/about', { scroll: false });

      expect(push).toHaveBeenCalledWith('/fr/about', { scroll: false });
    });

    it('calls a function localized for a fixed locale outside render', () => {
      const localizedNavigate = localize(navigate, {
        locale: 'es',
        prefix: '{-$locale}',
      });

      localizedNavigate({ to: '/about' });

      expect(navigate).toHaveBeenCalledWith({
        to: '/{-$locale}/about',
        params: { locale: 'es' },
      });
    });
  });

  describe('useLocalizeHref', () => {
    it('localizes for the current locale', () => {
      const { result } = renderHook(() => useLocalizeHref(), {
        wrapper: createLocaleWrapper('fr'),
      });

      expect(result.current('/about')).toBe('/fr/about');
    });

    it('localizes for the given locale', () => {
      const { result } = renderHook(() => useLocalizeHref('en'), {
        wrapper: createLocaleWrapper('fr'),
      });

      expect(result.current('/fr/about')).toBe('/about');
    });
  });
});
