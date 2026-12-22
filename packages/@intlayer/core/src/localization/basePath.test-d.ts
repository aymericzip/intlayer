import { describe, expectTypeOf, it } from 'bun:test';
import type {
  LocalizedPathname,
  LocalizedUrl,
  PathWithoutLocale,
  ResolvedBasePath,
  WithoutBasePath,
} from '@intlayer/types/module_augmentation';

/**
 * The base path is passed explicitly: this package declares none, so the
 * registry default (`''`) applies otherwise.
 */
describe('routing.basePath types', () => {
  type Locales = 'en' | 'fr' | 'zh';
  type Domains = { zh: { origin: 'https://a.cn'; exclusive: true } };
  type Url<
    Path extends string,
    L extends Locales,
    Mode extends string = 'prefix-no-default',
  > = LocalizedUrl<Path, L, Mode, 'en', Locales, Domains, '/app'>;

  it('should default to no base path', () => {
    expectTypeOf<ResolvedBasePath>().toEqualTypeOf<''>();
    expectTypeOf<WithoutBasePath<'/app/fr'>>().toEqualTypeOf<'/app/fr'>();
    expectTypeOf<
      PathWithoutLocale<'/app/fr', Locales>
    >().toEqualTypeOf<'/app/fr'>();
  });

  it('should remove the base path on full segments only', () => {
    expectTypeOf<WithoutBasePath<'/app/fr', '/app'>>().toEqualTypeOf<'/fr'>();
    expectTypeOf<WithoutBasePath<'/app', '/app'>>().toEqualTypeOf<'/'>();
    expectTypeOf<
      WithoutBasePath<'/application', '/app'>
    >().toEqualTypeOf<'/application'>();
    expectTypeOf<WithoutBasePath<string, '/app'>>().toEqualTypeOf<string>();
  });

  it('should strip the locale following the base path', () => {
    type Strip<Path extends string> = PathWithoutLocale<Path, Locales, '/app'>;

    expectTypeOf<Strip<'/app/fr/about'>>().toEqualTypeOf<'/app/about'>();
    expectTypeOf<Strip<'/app/fr'>>().toEqualTypeOf<'/app'>();
    expectTypeOf<Strip<'/fr/about'>>().toEqualTypeOf<'/about'>();
    expectTypeOf<
      Strip<'https://a.com/app/fr/about'>
    >().toEqualTypeOf<'https://a.com/app/about'>();
    expectTypeOf<Strip<string>>().toEqualTypeOf<string>();
  });

  it('should keep a carried base path in localized URLs', () => {
    expectTypeOf<Url<'/app/about', 'fr'>>().toEqualTypeOf<'/app/fr/about'>();
    expectTypeOf<Url<'/app/fr', 'en'>>().toEqualTypeOf<'/app'>();
    expectTypeOf<Url<'/about', 'fr'>>().toEqualTypeOf<'/fr/about'>();
    expectTypeOf<
      Url<'/app/fr/about', 'en', 'no-prefix'>
    >().toEqualTypeOf<'/app/about'>();
    expectTypeOf<
      LocalizedPathname<
        'https://a.com/app/about',
        'fr',
        'prefix-no-default',
        'en',
        Locales,
        Domains,
        '/app'
      >
    >().toEqualTypeOf<'/app/fr/about'>();
    expectTypeOf<Url<string, 'fr'>>().toEqualTypeOf<string>();
  });

  it('should add the base path on another domain', () => {
    expectTypeOf<Url<'/about', 'zh'>>().toEqualTypeOf<
      'https://a.cn/app/about' | '/about'
    >();
  });
});
