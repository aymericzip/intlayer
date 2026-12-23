import { describe, expectTypeOf, it } from 'bun:test';
import { localize } from './localize';

type Route = '/{-$locale}' | '/{-$locale}/about' | '/sitemap.xml' | '..';

/** Generic navigate checking `to`, as TanStack Router's does. */
const navigate = <const To extends Route>(_options: {
  to?: To;
  params?: { locale?: string };
  replace?: boolean;
}): Promise<void> => Promise.resolve();

const useNavigate = (_options?: { from?: string }) => navigate;

describe('localize types (global)', () => {
  it('takes routes with or without the route `prefix`', () => {
    const localizedNavigate = localize(navigate, { prefix: '{-$locale}' });

    void localizedNavigate({ to: '/about', replace: true });
    void localizedNavigate({ to: '/{-$locale}/about', locale: 'es' });
    void localizedNavigate({
      to: '/',
      params: (previous) => ({ ...previous }),
    });
    // @ts-expect-error unknown route
    void localizedNavigate({ to: '/unknown' });
    // @ts-expect-error unknown route, with the prefix
    void localizedNavigate({ to: '/{-$locale}/unknown' });
  });

  it('takes a required or a custom locale segment as `prefix`', () => {
    const navigateRequired = <
      const To extends '/$locale' | '/$locale/about',
    >(_options: {
      to?: To;
      params?: { locale?: string };
    }): Promise<void> => Promise.resolve();

    void localize(navigateRequired, { prefix: '$locale' })({ to: '/about' });
    void localize(navigate, { prefix: '{-$lang}' })({
      to: '/{-$locale}/about',
    });
  });

  it('keeps the type of hooks, functions and destinations', () => {
    expectTypeOf(localize(useNavigate)).toMatchTypeOf<typeof useNavigate>();
    expectTypeOf(localize(navigate)).toMatchTypeOf<typeof navigate>();
    expectTypeOf(localize('/about')).toEqualTypeOf<string>();
  });

  it('takes a `locale` in the destination of hooks and functions', () => {
    const localizedNavigate = localize(useNavigate)();

    void localizedNavigate({ to: '/{-$locale}/about' });
    void localizedNavigate({ to: '/{-$locale}/about', locale: 'fr' });
    void localize(navigate)({ to: '/sitemap.xml', locale: 'es' });
    // @ts-expect-error unknown route, without `locale`
    void localizedNavigate({ to: '/unknown' });

    const router = { navigate, back: () => {} };
    const localizedRouter = localize(() => router)();

    void localizedRouter.navigate({ to: '..', locale: 'fr' });
    localizedRouter.back();
  });

  it('takes routes without the `prefix` in the destination of hooks', () => {
    const prefixedNavigate = localize(useNavigate, {
      prefix: '{-$locale}',
    })();

    void prefixedNavigate({ to: '/about', locale: 'fr', replace: true });
    void prefixedNavigate({ to: '/{-$locale}/about' });
    // @ts-expect-error unknown route
    void prefixedNavigate({ to: '/unknown' });
  });

  it('keeps functions taking a path', () => {
    const navigatePath = (_path: string, _options?: { replace?: boolean }) =>
      undefined;

    expectTypeOf(localize(navigatePath)).toEqualTypeOf<typeof navigatePath>();
  });
});
