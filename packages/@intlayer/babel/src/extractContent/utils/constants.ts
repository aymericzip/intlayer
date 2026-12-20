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
