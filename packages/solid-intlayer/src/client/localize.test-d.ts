import { describe, expectTypeOf, it } from 'bun:test';
import type { SolidElement } from '../solidTypes';
import { localize } from './localize';

type RouteParams = {
  '/': Record<string, never>;
  '/users/:id': { id: string };
};

/** Generic link checking `params` against `href`. */
const TypedLink = <const Href extends keyof RouteParams>(props: {
  href: Href;
  params: RouteParams[Href];
}): SolidElement => props.href;

const PlainLink = (props: { href: string }): SolidElement => props.href;

const useNavigate =
  () =>
  (to: string, options?: { replace?: boolean }): void => {
    void to;
    void options;
  };

// Solid components are plain functions: calls infer props as JSX does
describe('localize types (Solid)', () => {
  it('keeps the type parameters of generic components', () => {
    const LocalizedTypedLink = localize(TypedLink);

    LocalizedTypedLink({ href: '/users/:id', params: { id: '1' } });
    LocalizedTypedLink({
      href: '/users/:id',
      locale: 'fr',
      params: { id: '1' },
    });
    // @ts-expect-error `id` is required by `/users/:id`, with `locale`
    LocalizedTypedLink({ href: '/users/:id', locale: 'fr', params: {} });
    // @ts-expect-error unknown route
    LocalizedTypedLink({ href: '/unknown', locale: 'fr', params: {} });
  });

  it('types `to` with or without the route `prefix`', () => {
    type Route = '/{-$locale}' | '/{-$locale}/about' | '/sitemap.xml' | '..';

    const RouteLink = (_props: {
      to?: Route;
      params?: { locale?: string };
      className?: string;
    }): SolidElement => null;
    const GenericRouteLink = <const To extends Route>(_props: {
      to?: To;
    }): SolidElement => null;

    const PrefixedLink = localize(RouteLink, { prefix: '{-$locale}' });
    const PrefixedGenericLink = localize(GenericRouteLink, {
      prefix: '{-$locale}',
    });

    expectTypeOf<Parameters<typeof PrefixedLink>[0]['to']>().toEqualTypeOf<
      Route | '/' | '/about' | undefined
    >();

    PrefixedLink({ className: 'link', params: { _splat: 'a' }, to: '/about' });
    PrefixedGenericLink({ locale: 'es', to: '/' });
    // @ts-expect-error unknown route
    PrefixedLink({ to: '/unknown' });
    PrefixedGenericLink({ to: '/{-$locale}/about' });
    PrefixedLink({ params: (previous) => ({ ...previous }), to: '/about' });
    // @ts-expect-error unknown route, with the prefix
    PrefixedGenericLink({ to: '/{-$locale}/unknown' });
  });

  it('adds a `locale` prop to components', () => {
    const LocalizedPlainLink = localize(PlainLink);

    LocalizedPlainLink({ href: '/about', locale: 'es' });
    // @ts-expect-error `href` is required
    LocalizedPlainLink({ locale: 'es' });
  });

  it('keeps the type of primitives', () => {
    expectTypeOf(localize(useNavigate)).toEqualTypeOf<typeof useNavigate>();
  });

  it('takes a `locale` in the destination of a localized primitive', () => {
    type Route = '/{-$locale}' | '/{-$locale}/about';

    // TanStack Router's `useNavigate`: a generic `navigate` checking `to`
    const useObjectNavigate =
      () =>
      <const To extends Route>(_options: {
        to?: To;
        search?: true;
      }): Promise<void> =>
        Promise.resolve();

    const navigate = localize(useObjectNavigate, { prefix: '{-$locale}' })();

    void navigate({ to: '/{-$locale}/about', search: true });
    void navigate({ to: '/{-$locale}/about', locale: 'fr' });
    // @ts-expect-error unknown route, without `locale`
    void navigate({ to: '/unknown' });
  });
});
