import type { TechLogoName } from '@intlayer/design-system/tech-logo';

type FrameworkDisplay = { name: string; logo?: TechLogoName };

/** Name and logo of the frameworks the CLI detects, by id. */
const FRAMEWORK_DISPLAYS: Readonly<Record<string, FrameworkDisplay>> = {
  adonis: { name: 'AdonisJS', logo: 'adonis' },
  analog: { name: 'Analog', logo: 'angular' },
  angular: { name: 'Angular', logo: 'angular' },
  astro: { name: 'Astro', logo: 'astro' },
  elysia: { name: 'Elysia', logo: 'elysia' },
  express: { name: 'Express', logo: 'express' },
  fastify: { name: 'Fastify', logo: 'fastify' },
  gatsby: { name: 'Gatsby', logo: 'react' },
  hono: { name: 'Hono', logo: 'hono' },
  lit: { name: 'Lit', logo: 'lit' },
  lynx: { name: 'Lynx', logo: 'lynx' },
  nestjs: { name: 'NestJS', logo: 'nestjs' },
  nextjs: { name: 'Next.js', logo: 'nextjs' },
  nuxt: { name: 'Nuxt', logo: 'nuxt' },
  preact: { name: 'Preact', logo: 'preact' },
  qwik: { name: 'Qwik' },
  react: { name: 'React', logo: 'react' },
  'react-native': { name: 'React Native', logo: 'react' },
  'react-router': { name: 'React Router', logo: 'react' },
  remix: { name: 'Remix', logo: 'remix' },
  solid: { name: 'SolidJS', logo: 'solid' },
  'solid-start': { name: 'SolidStart', logo: 'solid' },
  svelte: { name: 'Svelte', logo: 'svelte' },
  sveltekit: { name: 'SvelteKit', logo: 'svelte' },
  // Stored by older CLI versions, which did not report the UI library
  'tanstack-start': { name: 'React', logo: 'react' },
  vanilla: { name: 'JavaScript', logo: 'vanilla' },
  vue: { name: 'Vue.js', logo: 'vue' },
};

/**
 * Name and logo of a project framework.
 *
 * @param framework - Framework id of the project.
 * @returns `undefined` when no framework was detected or the id is unknown.
 */
export const getFrameworkDisplay = (
  framework: string | undefined
): FrameworkDisplay | undefined =>
  framework && Object.hasOwn(FRAMEWORK_DISPLAYS, framework)
    ? FRAMEWORK_DISPLAYS[framework]
    : undefined;
