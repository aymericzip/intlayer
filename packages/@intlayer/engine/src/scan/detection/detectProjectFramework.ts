/** Framework recognized from the packages of a project. */
type ProjectFrameworkSignature = {
  /** Same id as the scan signature of the framework, when there is one. */
  id: string;
  /** Any of these packages reveals the framework. */
  packages: readonly string[];
};

/**
 * Frameworks in detection order: a meta-framework comes before the UI library
 * it builds on, and server frameworks come last, since many front-end projects
 * also depend on one. TanStack Start is reported as its UI library. The Intlayer
 * adapters cover the workspaces whose UI library is installed at the root.
 */
const PROJECT_FRAMEWORKS = [
  { id: 'astro', packages: ['astro'] },
  { id: 'analog', packages: ['@analogjs/platform', '@analogjs/router'] },
  { id: 'nextjs', packages: ['next'] },
  { id: 'nuxt', packages: ['nuxt'] },
  { id: 'sveltekit', packages: ['@sveltejs/kit'] },
  { id: 'solid-start', packages: ['@solidjs/start'] },
  { id: 'remix', packages: ['remix', '@remix-run/react'] },
  { id: 'react-router', packages: ['@react-router/dev'] },
  { id: 'gatsby', packages: ['gatsby'] },
  { id: 'qwik', packages: ['@builder.io/qwik', '@qwik.dev/core'] },
  { id: 'react-native', packages: ['react-native', 'expo'] },
  { id: 'lynx', packages: ['@lynx-js/react', 'lynx-intlayer'] },
  { id: 'angular', packages: ['@angular/core', 'angular-intlayer'] },
  { id: 'vue', packages: ['vue', 'vue-intlayer'] },
  { id: 'svelte', packages: ['svelte', 'svelte-intlayer'] },
  { id: 'preact', packages: ['preact', 'preact-intlayer'] },
  {
    id: 'solid',
    packages: ['solid-js', 'solid-intlayer', '@tanstack/solid-start'],
  },
  {
    id: 'react',
    packages: ['react', 'react-intlayer', '@tanstack/react-start'],
  },
  { id: 'lit', packages: ['lit', 'lit-intlayer'] },
  { id: 'adonis', packages: ['@adonisjs/core'] },
  { id: 'nestjs', packages: ['@nestjs/core'] },
  { id: 'elysia', packages: ['elysia'] },
  { id: 'hono', packages: ['hono'] },
  { id: 'fastify', packages: ['fastify'] },
  { id: 'express', packages: ['express'] },
  { id: 'vanilla', packages: ['vanilla-intlayer', 'vite'] },
] as const satisfies readonly ProjectFrameworkSignature[];

/** Id of a framework recognized from the packages of a project. */
export type ProjectFramework = (typeof PROJECT_FRAMEWORKS)[number]['id'];

/**
 * Detects the framework of a project from its dependencies.
 *
 * @param dependencies - Merged `dependencies` and `devDependencies` of `package.json`.
 * @returns The framework id, or `undefined` when none is recognized.
 */
export const detectProjectFramework = (
  dependencies: Record<string, string>
): ProjectFramework | undefined =>
  PROJECT_FRAMEWORKS.find(({ packages }) =>
    packages.some((packageName) => packageName in dependencies)
  )?.id;
