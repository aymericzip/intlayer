import type { TechLogoName } from '../TechLogo';

/**
 * Logos of the technologies the scanner detects, by id. A framework without its
 * own logo gets the one of the library it builds on.
 */
const TECHNOLOGY_LOGOS: Readonly<Record<string, TechLogoName>> = {
  analog: 'angular',
  angular: 'angular',
  astro: 'astro',
  gatsby: 'react',
  nextjs: 'nextjs',
  nuxt: 'nuxt',
  react: 'react',
  'react-router': 'react',
  remix: 'remix',
  'remix-3': 'remix',
  solid: 'solid',
  'solid-start': 'solid',
  svelte: 'svelte',
  sveltekit: 'svelte',
  'tanstack-router': 'tanstack',
  'tanstack-start': 'tanstack',
  vue: 'vue',
};

/** Logo of a detected technology, if the design system has one. */
export const getTechnologyLogo = (
  technologyId: string
): TechLogoName | undefined =>
  Object.hasOwn(TECHNOLOGY_LOGOS, technologyId)
    ? TECHNOLOGY_LOGOS[technologyId]
    : undefined;
