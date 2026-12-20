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
    expectTypeOf(localize(useNavigate)).toEqualTypeOf<typeof useNavigate>();
    expectTypeOf(localize(navigate)).toEqualTypeOf<typeof navigate>();
    expectTypeOf(localize('/about')).toEqualTypeOf<string>();
  });
});
