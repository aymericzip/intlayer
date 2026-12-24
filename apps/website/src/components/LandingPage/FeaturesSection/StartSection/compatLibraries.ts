import type { TechLogoName } from '@intlayer/design-system/tech-logo';
import I18nextLogo from '~/components/I18nBenchmark/logo/i18next.webp';
import LinguiLogo from '~/components/I18nBenchmark/logo/lingui.webp';
import NextIntlLogo from '~/components/I18nBenchmark/logo/next-intl.webp';
import SvelteI18nLogo from '~/components/I18nBenchmark/logo/svelte-i18n.webp';
import VueI18nLogo from '~/components/I18nBenchmark/logo/vue-i18n.webp';
import type { Framework } from '../FrameworkContext';
import FormatJSLogo from './format-js.svg';

export type CompatLibraryId =
  | 'next-intl'
  | 'next-i18next'
  | 'react-i18next'
  | 'react-intl'
  | 'lingui'
  | 'vue-i18n'
  | 'nuxtjs-i18n'
  | 'svelte-i18n'
  | 'ngx-translate'
  | 'i18next';

export type CompatLibrary = {
  id: CompatLibraryId;
  name: string;
  /** Image of the library, or logo of its framework when it has none. */
  logo: { url: string } | { tech: TechLogoName };
  migrationPath: `/doc/migration/${string}`;
};

/**
 * Frameworks with a compat adapter, each with the libraries whose code runs on
 * Intlayer through one. The first library is shown by default.
 */
const COMPAT_LIBRARIES = {
  next: [
    {
      id: 'next-intl',
      name: 'next-intl',
      logo: { url: NextIntlLogo },
      migrationPath: '/doc/migration/next-intl',
    },
    {
      id: 'next-i18next',
      name: 'next-i18next',
      logo: { url: I18nextLogo },
      migrationPath: '/doc/migration/next-i18next',
    },
  ],
  react: [
    {
      id: 'react-i18next',
      name: 'react-i18next',
      logo: { url: I18nextLogo },
      migrationPath: '/doc/migration/react-i18next',
    },
    {
      id: 'react-intl',
      name: 'react-intl',
      logo: { url: FormatJSLogo },
      migrationPath: '/doc/migration/react-intl',
    },
    {
      id: 'lingui',
      name: 'Lingui',
      logo: { url: LinguiLogo },
      migrationPath: '/doc/migration/lingui',
    },
  ],
  vue: [
    {
      id: 'vue-i18n',
      name: 'vue-i18n',
      logo: { url: VueI18nLogo },
      migrationPath: '/doc/migration/vue-i18n',
    },
    {
      id: 'nuxtjs-i18n',
      name: '@nuxtjs/i18n',
      logo: { tech: 'nuxt' },
      migrationPath: '/doc/migration/nuxtjs-i18n',
    },
  ],
  svelte: [
    {
      id: 'svelte-i18n',
      name: 'svelte-i18n',
      logo: { url: SvelteI18nLogo },
      migrationPath: '/doc/migration/svelte-i18n',
    },
  ],
  angular: [
    {
      id: 'ngx-translate',
      name: 'ngx-translate',
      logo: { tech: 'angular' },
      migrationPath: '/doc/migration/ngx-translate',
    },
  ],
  vanilla: [
    {
      id: 'i18next',
      name: 'i18next',
      logo: { url: I18nextLogo },
      migrationPath: '/doc/migration/i18next',
    },
  ],
} as const satisfies Partial<
  Record<Framework, readonly [CompatLibrary, ...CompatLibrary[]]>
>;

export type CompatFramework = keyof typeof COMPAT_LIBRARIES;

export const COMPAT_FRAMEWORKS = Object.keys(
  COMPAT_LIBRARIES
) as CompatFramework[];

type CompatSelection = {
  /** The framework picked, or React when it has no adapter. */
  framework: CompatFramework;
  libraries: readonly CompatLibrary[];
  library: CompatLibrary;
};

/**
 * Libraries to show for a framework.
 *
 * @param framework - Framework picked by the visitor.
 * @param libraryId - Library picked, ignored when it is for another framework.
 */
export const getCompatSelection = (
  framework: Framework,
  libraryId?: CompatLibraryId
): CompatSelection => {
  const compatFramework =
    COMPAT_FRAMEWORKS.find((supported) => supported === framework) ?? 'react';
  const libraries: readonly [CompatLibrary, ...CompatLibrary[]] =
    COMPAT_LIBRARIES[compatFramework];

  return {
    framework: compatFramework,
    libraries,
    library: libraries.find(({ id }) => id === libraryId) ?? libraries[0],
  };
};
