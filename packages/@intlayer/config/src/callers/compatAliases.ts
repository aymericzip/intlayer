/**
 * Import specifiers each compat adapter takes over in a Vite build, with the
 * module serving them. Shared by the adapters' Vite plugins and the Astro
 * integrations of `astro-intlayer/compat`.
 *
 * Order matters: Vite applies the first alias matching an import, so subpaths
 * come before their package root.
 */
export const COMPAT_ALIASES_BY_PACKAGE = {
  '@intlayer/i18next': { i18next: '@intlayer/i18next' },
  '@intlayer/react-i18next': {
    'react-i18next': '@intlayer/react-i18next',
    i18next: '@intlayer/i18next',
  },
  '@intlayer/use-intl': { 'use-intl': '@intlayer/use-intl' },
  '@intlayer/react-intl': { 'react-intl': '@intlayer/react-intl' },
  '@intlayer/lingui': {
    '@lingui/core/macro': '@intlayer/lingui/macro',
    '@lingui/react/macro': '@intlayer/lingui/react/macro',
    '@lingui/core': '@intlayer/lingui',
    '@lingui/react': '@intlayer/lingui',
  },
  '@intlayer/vue-i18n': { 'vue-i18n': '@intlayer/vue-i18n' },
  '@intlayer/svelte-i18n': { 'svelte-i18n': '@intlayer/svelte-i18n' },
} as const satisfies Record<string, Record<string, string>>;

/** Compat adapter that only needs import aliases in a Vite build. */
export type AliasedCompatPackage = keyof typeof COMPAT_ALIASES_BY_PACKAGE;
