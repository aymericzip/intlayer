import type { TechLogoName } from '@intlayer/design-system/tech-logo';

export type DemoFramework = 'nextjs' | 'tanstack' | 'astro' | 'nuxt' | 'svelte';

/** What the frame shows: the template in the IDE, or the running application. */
export type DemoView = 'code' | 'demo';

type Demo = {
  framework: DemoFramework;
  /** Name given to the IDE and to the frame titles. */
  name: string;
  logo: TechLogoName;
  /** Template opened in the IDE. */
  repoPath: string;
  /** Deployed template. */
  applicationUrl: string;
};

/** Demos of the section, the same as in the framework guides of the docs. */
export const DEMOS: [Demo, ...Demo[]] = [
  {
    framework: 'nextjs',
    name: 'Next.js',
    logo: 'nextjs',
    repoPath: '/aymericzip/intlayer-next-16-template',
    applicationUrl: 'https://next-16.intlayer.org',
  },
  {
    framework: 'tanstack',
    name: 'Tanstack Start',
    logo: 'tanstack',
    repoPath: '/aymericzip/intlayer-tanstack-start-template',
    applicationUrl: 'https://tanstack-start.intlayer.org',
  },
  {
    framework: 'astro',
    name: 'Astro',
    logo: 'astro',
    repoPath: '/aymericzip/intlayer-astro-template',
    applicationUrl: 'https://astro.intlayer.org',
  },
  {
    framework: 'nuxt',
    name: 'Nuxt',
    logo: 'nuxt',
    repoPath: '/aymericzip/intlayer-nuxt-4-template',
    applicationUrl: 'https://nuxt-4.intlayer.org',
  },
  {
    framework: 'svelte',
    name: 'Svelte',
    logo: 'svelte',
    repoPath: '/aymericzip/intlayer-vite-svelte-template',
    applicationUrl: 'https://vite-svelte.intlayer.org',
  },
];
