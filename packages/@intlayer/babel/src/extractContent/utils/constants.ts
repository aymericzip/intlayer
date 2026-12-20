/**
 * The list of supported Intlayer integration packages.
 * This is the single source of truth for package name validation.
 *
 * Order matter for resolution
 */
export const packageList = [
  'next-intlayer',
  'react-intlayer',
  'vue-intlayer',
  'svelte-intlayer',
  'preact-intlayer',
  'solid-intlayer',
  'angular-intlayer',
  'lit-intlayer',
  'express-intlayer',
  'hono-intlayer',
  'fastify-intlayer',
  'adonis-intlayer',
  'intlayer',
] as const;

/**
 * Intlayer package behind each compat adapter: a project that only installs the
 * adapter still gets the hooks of its framework.
 */
export const COMPAT_PACKAGE_NAMES: Readonly<Record<string, PackageName>> = {
  '@intlayer/next-intl': 'next-intlayer',
  '@intlayer/next-i18next': 'next-intlayer',
  '@intlayer/react-i18next': 'react-intlayer',
  '@intlayer/react-intl': 'react-intlayer',
  '@intlayer/use-intl': 'react-intlayer',
  '@intlayer/lingui': 'react-intlayer',
  '@intlayer/vue-i18n': 'vue-intlayer',
  '@intlayer/nuxtjs-i18n': 'vue-intlayer',
  '@intlayer/svelte-i18n': 'svelte-intlayer',
  '@intlayer/ngx-translate': 'angular-intlayer',
};

/** Packages that support a `/server` sub-path for React Server Components. */
export const SERVER_CAPABLE_PACKAGES: ReadonlySet<string> = new Set([
  'next-intlayer',
]);

export type PackageName = (typeof packageList)[number];

/**
 * Packages whose insertion plugin renders elements passed as values
 * (`content.key({ email: <Email /> })`), so a sentence wrapping an element is
 * extracted as one message instead of being split around it.
 */
export const NODE_INSERTION_PACKAGES: ReadonlySet<string> = new Set([
  'next-intlayer',
  'react-intlayer',
  'preact-intlayer',
  'solid-intlayer',
]);
