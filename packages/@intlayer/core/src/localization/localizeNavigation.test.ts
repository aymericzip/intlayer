import { describe, expect, it, vi } from 'bun:test';
import * as Locales from '@intlayer/types/locales';
import type { LocalesValues } from '@intlayer/types/module_augmentation';
import type { RoutingOptions } from './getPrefix';
import { localize } from './localize';
import { createDestinationLocalizer } from './localizeDestination';
import {
  createLocalizeHook,
  getLocaleGetter,
  localizeNavigation,
} from './localizeNavigation';
import { getNativeTarget } from './nativeTarget';
import {
  createRoutePatternLocalizer,
  getRouteSegmentParam,
} from './routePattern';

const routing: RoutingOptions = {
  locales: [Locales.ENGLISH, Locales.FRENCH, Locales.SPANISH],
  defaultLocale: Locales.ENGLISH,
  mode: 'prefix-no-default',
  currentDomain: 'example.com',
};

const localizer = createDestinationLocalizer({ routing });
const getFrench = (): LocalesValues => Locales.FRENCH;

describe('createDestinationLocalizer', () => {
  it('localizes paths, their object form and destination keys', () => {
    expect(localizer('/about', Locales.FRENCH)).toBe('/fr/about');
    expect(localizer({ pathname: '/about' }, Locales.FRENCH)).toEqual({
      pathname: '/fr/about',
    });
    expect(localizer({ to: '/about', replace: true }, Locales.FRENCH)).toEqual({
      to: '/fr/about',
      replace: true,
    });
  });

  it('reads and removes a `locale` override', () => {
    expect(
      localizer({ href: '/about', locale: Locales.SPANISH }, Locales.FRENCH)
    ).toEqual({ href: '/es/about' });
  });

  it('returns the same value when nothing changes', () => {
    const props = { to: '#faq', children: 'FAQ' };

    expect(localizer(props, Locales.FRENCH)).toBe(props);
    expect(localizer(-1, Locales.FRENCH)).toBe(-1);
  });
});

describe('createRoutePatternLocalizer', () => {
  const routeLocalizer = createRoutePatternLocalizer({
    prefix: '{-$locale}',
    routing,
  });

  it('prefixes absolute paths and sets the locale param', () => {
    expect(routeLocalizer({ to: '/about' }, Locales.FRENCH)).toEqual({
      to: '/{-$locale}/about',
      params: { locale: 'fr' },
    });
    expect(routeLocalizer({ to: '/fr/about' }, Locales.ENGLISH)).toEqual({
      to: '/{-$locale}/about',
      params: { locale: undefined },
    });
  });

  it('keeps patterns, relative destinations and a locale set in params', () => {
    expect(
      routeLocalizer(
        { to: '/{-$locale}/about', params: { locale: 'es' } },
        Locales.FRENCH
      )
    ).toEqual({ to: '/{-$locale}/about', params: { locale: 'es' } });
    expect(routeLocalizer({ to: '..' }, Locales.FRENCH)).toEqual({
      to: '..',
    });
  });
  it('sets every locale under a required segment', () => {
    const requiredLocalizer = createRoutePatternLocalizer({
      prefix: '$locale',
      routing: { ...routing, mode: 'prefix-all' },
    });

    expect(requiredLocalizer({ to: '/about' }, Locales.ENGLISH)).toEqual({
      to: '/$locale/about',
      params: { locale: 'en' },
    });
  });

  it('takes the locale parameter from the prefix', () => {
    const langLocalizer = createRoutePatternLocalizer({
      prefix: '{-$lang}',
      routing,
    });

    expect(langLocalizer({ to: '/about' }, Locales.FRENCH)).toEqual({
      to: '/{-$lang}/about',
      params: { lang: 'fr' },
    });
    expect(getRouteSegmentParam(':lang?')).toBe('lang');
    expect(getRouteSegmentParam('[[...locale]]')).toBe('locale');
    expect(getRouteSegmentParam('about')).toBeUndefined();
  });

  it('puts the locale in search without a locale segment', () => {
    const searchLocalizer = createRoutePatternLocalizer({
      prefix: '{-$locale}',
      routing: { ...routing, mode: 'search-params' },
    });

    expect(
      searchLocalizer({ to: '/about', search: { tab: 'team' } }, Locales.FRENCH)
    ).toEqual({ to: '/about', search: { tab: 'team', locale: 'fr' } });

    const { search } = searchLocalizer(
      { to: '/about', search: true },
      Locales.ENGLISH
    ) as { search: (previous: object) => object };

    expect(search({ tab: 'team' })).toEqual({ tab: 'team', locale: 'en' });
  });

  it('leaves destinations alone without a locale in the URL', () => {
    const noPrefixLocalizer = createRoutePatternLocalizer({
      prefix: '{-$locale}',
      routing: { ...routing, mode: 'no-prefix' },
    });
    const props = { to: '/about' };

    expect(noPrefixLocalizer(props, Locales.FRENCH)).toBe(props);
  });

  it('keeps route patterns of object forms, the locale going to their params', () => {
    const patternLocalizer = createRoutePatternLocalizer({ routing });

    expect(
      patternLocalizer(
        { href: { pathname: '/[locale]/users/[id]', params: { id: '1' } } },
        Locales.FRENCH
      )
    ).toEqual({
      href: {
        pathname: '/[locale]/users/[id]',
        params: { id: '1', locale: 'fr' },
      },
    });
    expect(
      patternLocalizer({ pathname: '/[locale]/about' }, Locales.SPANISH)
    ).toEqual({ pathname: '/[locale]/about', params: { locale: 'es' } });
    expect(patternLocalizer('/about', Locales.FRENCH)).toBe('/fr/about');
  });
});

describe('localizeNavigation', () => {
  it('localizes the first argument of a function', () => {
    const navigate = vi.fn();

    localizeNavigation(
      navigate,
      getFrench,
      localizer
    )('/about', {
      replace: true,
    });

    expect(navigate).toHaveBeenCalledWith('/fr/about', { replace: true });
  });

  it('localizes the navigation methods of an object only', () => {
    const router = {
      push: vi.fn(),
      addRoute: vi.fn(),
      pathname: '/about',
    };
    const localizedRouter = localizeNavigation(router, getFrench, localizer);

    localizedRouter.push('/about');
    localizedRouter.addRoute({ path: '/new' });

    expect(router.push).toHaveBeenCalledWith('/fr/about');
    expect(router.addRoute).toHaveBeenCalledWith({ path: '/new' });
    expect(localizedRouter.pathname).toBe('/about');
    expect(localizedRouter.push).toBe(localizedRouter.push);
  });

  it('calls methods on the router itself', () => {
    class Router {
      calls: string[] = [];

      push(destination: string) {
        this.calls.push(destination);
      }
    }
    const router = new Router();

    localizeNavigation(router, getFrench, localizer).push('/about');

    expect(router.calls).toEqual(['/fr/about']);
  });

  it('reads the locale at each call', () => {
    const navigate = vi.fn();
    let locale: LocalesValues = Locales.FRENCH;
    const localizedNavigate = localizeNavigation(
      navigate,
      () => locale,
      localizer
    );

    localizedNavigate('/about');
    locale = Locales.SPANISH;
    localizedNavigate('/about');

    expect(navigate.mock.calls).toEqual([['/fr/about'], ['/es/about']]);
  });

  it('is localized once when given to localize()', () => {
    const navigate = vi.fn();
    const localizedNavigate = localizeNavigation(navigate, getFrench);

    expect(getNativeTarget(localizedNavigate)).toBe(navigate);

    localize(localizedNavigate, { ...routing, locale: Locales.SPANISH })(
      '/about'
    );

    expect(navigate).toHaveBeenCalledWith('/es/about');
  });
});

describe('createLocalizeHook', () => {
  let currentLocale: LocalesValues = Locales.FRENCH;
  const localizeHook = createLocalizeHook(() => getLocaleGetter(currentLocale));

  it('localizes what the hook returns, kept stable per locale', () => {
    const navigate = vi.fn();
    const useNativeNavigate = () => navigate;
    const useNavigate = localizeHook(useNativeNavigate, localizer);

    const frenchNavigate = useNavigate();

    expect(useNavigate()).toBe(frenchNavigate);

    frenchNavigate('/about');
    currentLocale = Locales.SPANISH;
    useNavigate()('/about');

    expect(navigate.mock.calls).toEqual([['/fr/about'], ['/es/about']]);
    expect(getNativeTarget(useNavigate)).toBe(useNativeNavigate);
  });

  it('returns other values as they are', () => {
    const usePathname = localizeHook(() => '/about');

    expect(usePathname()).toBe('/about');
  });
});
