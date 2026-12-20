import { afterEach, describe, expect, it, vi } from 'bun:test';
import * as Locales from '@intlayer/types/locales';
import type { LocalesValues } from '@intlayer/types/module_augmentation';
import { registerAmbientLocaleResolver } from '../interpreter/resolveInterpreterLocale';
import type { RoutingOptions } from './getPrefix';
import { createLocalize, localize } from './localize';
import type { LocaleGetter } from './localizeNavigation';

const routing: RoutingOptions = {
  locales: [Locales.ENGLISH, Locales.FRENCH, Locales.SPANISH],
  defaultLocale: Locales.ENGLISH,
  mode: 'prefix-no-default',
  currentDomain: 'example.com',
};

/** A `localize` whose current locale is `locale`. */
const createTestLocalize = (locale: LocalesValues) => {
  const getLocale: LocaleGetter = () => locale;

  return createLocalize({ getLocale });
};

const localizeInFrench = createTestLocalize(Locales.FRENCH);

describe('createLocalize', () => {
  describe('functions', () => {
    it('localizes string arguments', () => {
      const navigate = vi.fn();

      localizeInFrench(navigate, routing)('/about', { replace: true });

      expect(navigate).toHaveBeenCalledWith('/fr/about', { replace: true });
    });

    it('keeps relative, external and numeric destinations', () => {
      const navigate = vi.fn();
      const localizedNavigate = localizeInFrench(navigate, routing);

      localizedNavigate('..');
      localizedNavigate('https://github.com');
      localizedNavigate(-1);

      expect(navigate.mock.calls).toEqual([
        ['..'],
        ['https://github.com'],
        [-1],
      ]);
    });

    it('localizes the destination keys of an options object', () => {
      const navigate = vi.fn();

      localizeInFrench(navigate, routing)({ to: '/about', replace: true });

      expect(navigate).toHaveBeenCalledWith({ to: '/fr/about', replace: true });
    });

    it('passes objects without destination untouched', () => {
      const navigate = vi.fn();
      const state = { replace: true, state: { from: '/about' } };

      localizeInFrench(navigate, routing)('/about', state);

      expect(navigate.mock.calls[0]?.[1]).toBe(state);
    });

    it('localizes the object form of a destination', () => {
      const push = vi.fn();

      localizeInFrench(
        push,
        routing
      )({ pathname: '/about', query: { page: 2 } });

      expect(push).toHaveBeenCalledWith({
        pathname: '/fr/about',
        query: { page: 2 },
      });
    });

    it('localizes for the `locale` of an options object, and strips it', () => {
      const navigate = vi.fn();

      localizeInFrench(navigate, routing)({ to: '/about', locale: 'es' });

      expect(navigate).toHaveBeenCalledWith({ to: '/es/about' });
    });

    it('localizes the first command of a command array', () => {
      const navigate = vi.fn();

      localizeInFrench(navigate, routing)(['/products', 42]);

      expect(navigate).toHaveBeenCalledWith(['/fr/products', 42]);
    });

    it('uses a fixed locale from the options', () => {
      const navigate = vi.fn();

      localizeInFrench(navigate, { ...routing, locale: 'es' })('/about');

      expect(navigate).toHaveBeenCalledWith('/es/about');
    });

    it('keeps `this` for methods', () => {
      const router = {
        base: '/app',
        push(this: { base: string }, path: string) {
          return `${this.base}${path}`;
        },
      };

      router.push = localizeInFrench(router.push, routing);

      expect(router.push('/about')).toBe('/app/fr/about');
    });
  });

  describe('route patterns', () => {
    it('sets the locale in `params` instead of rewriting the pattern', () => {
      const navigate = vi.fn();

      localizeInFrench(navigate, routing)({ to: '/{-$locale}/about' });

      expect(navigate).toHaveBeenCalledWith({
        to: '/{-$locale}/about',
        params: { locale: 'fr' },
      });
    });

    it('sets no locale segment for the default locale', () => {
      const navigate = vi.fn();

      createTestLocalize(Locales.ENGLISH)(navigate, routing)({
        to: '/{-$locale}/about',
        params: { slug: 'intro' },
      });

      expect(navigate).toHaveBeenCalledWith({
        to: '/{-$locale}/about',
        params: { slug: 'intro', locale: undefined },
      });
    });

    it('keeps a locale set in `params`', () => {
      const navigate = vi.fn();
      const params = { locale: 'es' };

      localizeInFrench(navigate, routing)({ to: '/$locale/about', params });

      expect(navigate.mock.calls[0]?.[0].params).toBe(params);
    });

    it('wraps functional `params`', () => {
      const navigate = vi.fn();

      localizeInFrench(
        navigate,
        routing
      )({
        to: '/:locale?/blog/:slug',
        params: (previous: Record<string, string>) => ({
          ...previous,
          slug: 'next',
        }),
      });

      const params = navigate.mock.calls[0]?.[0].params;

      expect(params({ locale: 'en', slug: 'intro' })).toEqual({
        locale: 'fr',
        slug: 'next',
      });
    });

    it('supports another parameter name', () => {
      const navigate = vi.fn();

      localizeInFrench(navigate, { ...routing, localeParam: 'lang' })({
        to: '/{-$lang}/about',
      });

      expect(navigate).toHaveBeenCalledWith({
        to: '/{-$lang}/about',
        params: { lang: 'fr' },
      });
    });
  });

  describe('already localized targets', () => {
    it('localizes once, with the options of the last call', () => {
      const navigate = vi.fn();
      const fromAlias = localizeInFrench(navigate, routing);

      localizeInFrench(fromAlias, { ...routing, prefix: '{-$locale}' })({
        to: '/about',
      });

      expect(navigate).toHaveBeenCalledWith({
        to: '/{-$locale}/about',
        params: { locale: 'fr' },
      });
    });
  });

  describe('prefix', () => {
    const withPrefix = { ...routing, prefix: '{-$locale}' };

    it('prepends the prefix to absolute destinations', () => {
      const navigate = vi.fn();
      const localizedNavigate = localizeInFrench(navigate, withPrefix);

      localizedNavigate({ to: '/about?tab=team#top' });
      localizedNavigate({ to: '/' });
      localizedNavigate({ to: '/?tab=team' });

      expect(navigate.mock.calls.map(([options]) => options)).toEqual([
        { to: '/{-$locale}/about?tab=team#top', params: { locale: 'fr' } },
        { to: '/{-$locale}', params: { locale: 'fr' } },
        { to: '/{-$locale}?tab=team', params: { locale: 'fr' } },
      ]);
    });

    it('replaces the locale a destination already carries', () => {
      const navigate = vi.fn();
      const localizedNavigate = localizeInFrench(navigate, withPrefix);

      localizedNavigate({ to: '/es/about' });
      localizedNavigate({ to: '/es' });
      localizedNavigate({ to: '/es?tab=team' });
      localizedNavigate({ to: '/estate' });

      expect(navigate.mock.calls.map(([options]) => options.to)).toEqual([
        '/{-$locale}/about',
        '/{-$locale}',
        '/{-$locale}?tab=team',
        '/{-$locale}/estate',
      ]);
    });

    it('keeps destinations already holding the locale parameter', () => {
      const navigate = vi.fn();

      localizeInFrench(navigate, withPrefix)({ to: '/{-$locale}/about' });

      expect(navigate).toHaveBeenCalledWith({
        to: '/{-$locale}/about',
        params: { locale: 'fr' },
      });
    });

    it('keeps relative, external and file destinations', () => {
      const navigate = vi.fn();
      const localizedNavigate = localizeInFrench(navigate, withPrefix);
      const destinations = ['..', 'about', 'https://other.com', '/logo.png'];

      for (const to of destinations) localizedNavigate({ to });

      expect(navigate.mock.calls.map(([options]) => options.to)).toEqual(
        destinations
      );
    });

    it('prefixes string arguments and the `locale` override', () => {
      const navigate = vi.fn();
      const localizedNavigate = localizeInFrench(navigate, withPrefix);

      localizedNavigate('/about');
      localizedNavigate({ to: '/about', locale: 'es' });

      expect(navigate.mock.calls.map(([options]) => options)).toEqual([
        '/{-$locale}/about',
        { to: '/{-$locale}/about', params: { locale: 'es' } },
      ]);
    });
  });

  describe('results', () => {
    it('localizes the function a hook returns', () => {
      const navigate = vi.fn();
      const useNavigate = localizeInFrench(() => navigate, routing);

      useNavigate()({ to: '/about' });

      expect(navigate).toHaveBeenCalledWith({ to: '/fr/about' });
    });

    it('returns the same wrapper for the same result and locale', () => {
      const navigate = vi.fn();
      const useNavigate = localizeInFrench(() => navigate, routing);

      expect(useNavigate()).toBe(useNavigate());
    });

    it('localizes the methods of a returned object, with their `this`', () => {
      class Router {
        #history: string[] = [];

        push(path: string) {
          this.#history.push(path);
        }

        get history() {
          return this.#history;
        }
      }

      const router = new Router();
      const useRouter = localizeInFrench(() => router, routing);

      useRouter().push('/about');

      expect(router.history).toEqual(['/fr/about']);
    });

    it('does not wrap promises and primitives', async () => {
      const promise = Promise.resolve('done');
      const navigate = localizeInFrench(() => promise, routing);

      expect(navigate()).toBe(promise);
      expect(localizeInFrench(() => '/about', routing)()).toBe('/about');
    });

    it('localizes the methods of an object target', () => {
      const navigateByUrl = vi.fn();
      const router = localizeInFrench({ navigateByUrl }, routing);

      router.navigateByUrl('/about');

      expect(navigateByUrl).toHaveBeenCalledWith('/fr/about');
    });
  });

  describe('options', () => {
    it('localizes custom keys', () => {
      const render = vi.fn();

      localizeInFrench(render, { ...routing, keys: ['as'] })({
        as: '/about',
        to: '/contact',
      });

      expect(render).toHaveBeenCalledWith({ as: '/fr/about', to: '/contact' });
    });

    it('applies a custom mapper', () => {
      const render = vi.fn();

      localizeInFrench(render, {
        ...routing,
        map: (props, { locale, localizeHref }) => ({
          ...(props as object),
          destination: localizeHref('/about'),
          locale,
        }),
      })({ title: 'About' });

      expect(render).toHaveBeenCalledWith({
        title: 'About',
        destination: '/fr/about',
        locale: 'fr',
      });
    });
  });

  describe('object views', () => {
    it('hands the binding the keys it localizes and a localizer', () => {
      let currentLocale: LocalesValues = Locales.FRENCH;
      const viewObject = vi.fn(
        (
          source: Record<string, unknown>,
          _destinationKeys: readonly string[],
          _localizeObject: (
            object: Record<string, unknown>
          ) => Record<string, unknown>
        ) => source
      );
      const viewLocalize = createLocalize({
        useLocaleGetter: () => () => currentLocale,
        viewObject,
      });
      const source = { to: '/about', title: 'About' };

      viewLocalize((props: object) => props, routing)(source);

      const [viewedSource, destinationKeys, localizeObject] =
        viewObject.mock.calls[0] ?? [];

      expect(viewedSource).toBe(source);
      expect(destinationKeys).toEqual(['to', 'href']);
      expect(localizeObject?.({ to: '/about' })).toEqual({ to: '/fr/about' });

      currentLocale = Locales.SPANISH;

      expect(localizeObject?.({ to: '/about', locale: 'fr' })).toEqual({
        to: '/fr/about',
      });
      expect(localizeObject?.({ to: '/about' })).toEqual({ to: '/es/about' });
    });
  });
});

describe('localize', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('localizes for the ambient locale', () => {
    const unregister = registerAmbientLocaleResolver(() => Locales.FRENCH);
    const redirect = vi.fn();

    localize(redirect, routing)('/login');

    unregister();

    expect(redirect).toHaveBeenCalledWith('/fr/login');
  });

  it('localizes a destination given directly', () => {
    expect(localize('/about', { ...routing, locale: 'es' })).toBe('/es/about');
  });
});
