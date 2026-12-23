/** How a built example is served: by its own command, or as static files. */
export type ExampleServer =
  | {
      /** Command that listens on `port`, also given as `PORT`. */
      getCommand: (port: number) => string[];
    }
  | {
      /** Directory of a single-page app, relative to the example. */
      directory: string;
    };

/** One HTTP request and what its response must be. */
export type RequestCheck = {
  path: string;
  method?: 'GET' | 'POST' | 'DELETE';
  headers?: Record<string, string>;
  /** Form fields sent as the body. */
  form?: Record<string, string>;
  /** @default 200 */
  status?: number;
  /** `lang` attribute of the `<html>` element. */
  lang?: string;
  /** Text the response must contain, compared without the HTML markup. */
  text?: string;
};

/** How the locale switcher of an app is operated, as CSS selectors. */
export type LocaleSwitch =
  | { select: string; value: string }
  | {
      option: string;
      /** Button that shows the option, when it is not always visible. */
      menu?: string;
    };

/** Locale change made in a real browser. */
export type BrowserCheck = {
  path: string;
  initialText: string;
  switchedText: string;
  localeSwitch: LocaleSwitch;
};

/** Generated file to read after the build of an app that has no server. */
export type OutputCheck = { file: string; texts: string[] };

export type ExampleApp = {
  /** Folder in `examples/`. */
  name: string;
  /** Why the app cannot be tested for now. */
  skipReason?: string;
  /** @default [['bun', 'run', 'build']] */
  buildCommands?: string[][];
  /** Tracked folders the Intlayer compiler writes to during the build. */
  extractionDirectories?: string[];
  server?: ExampleServer;
  requests?: RequestCheck[];
  browser?: BrowserCheck;
  outputs?: OutputCheck[];
};

const BUILD_CI_COMMAND = ['bun', 'run', 'build:ci'];

/** Runs a script of the example that reads its port from `PORT`. */
const runScript = (script: string): ExampleServer => ({
  getCommand: () => ['bun', 'run', script],
});

/** Runs a script of the example that takes its port as an argument. */
const runScriptWithPortArgument = (
  script: string,
  ...extraArguments: string[]
): ExampleServer => ({
  getCommand: (port) => [
    'bun',
    'run',
    script,
    '--port',
    String(port),
    ...extraArguments,
  ],
});

/** Runs a Node server built by the example, which reads its port from `PORT`. */
const runNodeServer = (file: string): ExampleServer => ({
  getCommand: () => ['node', file],
});

const VITE_PREVIEW = runScriptWithPortArgument('preview', '--strictPort');

type ShowcaseAppOptions = {
  name: string;
  server: ExampleServer;
  /** Name of the framework in the page title. */
  framework?: string;
  englishText?: string;
  frenchText?: string;
  /** Whether an unknown URL answers 404: a Vite preview serves the app. */
  hasNotFoundStatus?: boolean;
  localeSwitch?: LocaleSwitch;
};

/** The feature showcase, ported to each framework with the same page. */
const createShowcaseApp = ({
  name,
  server,
  framework,
  englishText = `Every Intlayer feature, running in ${framework}`,
  frenchText = `Toutes les fonctionnalités d’Intlayer, dans une app ${framework}`,
  hasNotFoundStatus = true,
  localeSwitch = {
    menu: 'button[aria-label="Change the language"]',
    option: '[aria-label="Change the language fr"]',
  },
}: ShowcaseAppOptions): ExampleApp => ({
  name,
  server,
  requests: [
    { path: '/', lang: 'en', text: englishText },
    { path: '/fr', lang: 'fr', text: frenchText },
    { path: '/sitemap.xml', text: '/fr' },
    ...(hasNotFoundStatus ? [{ path: '/fr/missing-page', status: 404 }] : []),
  ],
  browser: {
    path: '/',
    initialText: englishText,
    switchedText: frenchText,
    localeSwitch,
  },
});

type CompatSinglePageAppOptions = {
  name: string;
  extractionDirectories?: string[];
  frenchText?: string;
};

/** The Vite single-page app that keeps the API of another i18n library. */
const createCompatSinglePageApp = ({
  name,
  extractionDirectories,
  frenchText = 'Bonjour Ada, cette page est propulsée par Intlayer',
}: CompatSinglePageAppOptions): ExampleApp => ({
  name,
  extractionDirectories,
  server: VITE_PREVIEW,
  requests: [{ path: '/' }],
  browser: {
    path: '/',
    initialText: 'Hello Ada, this page is powered by Intlayer',
    switchedText: frenchText,
    localeSwitch: { select: '.locale-switcher select', value: 'fr' },
  },
});

type BackendAppOptions = {
  name: string;
  buildCommands?: string[][];
  /** Routes that all return the example content in the request locale. */
  paths: string[];
  /** Route that fails with a translated message. */
  errorPath?: string;
};

/** A backend whose routes return the same content in the request locale. */
const createBackendApp = ({
  name,
  buildCommands,
  paths,
  errorPath,
}: BackendAppOptions): ExampleApp => ({
  name,
  buildCommands,
  server: runScript('start'),
  requests: [
    ...paths.flatMap((path): RequestCheck[] => [
      { path, text: 'in English' },
      { path, headers: { 'accept-language': 'fr' }, text: 'en français' },
      {
        path,
        headers: { cookie: 'INTLAYER_LOCALE=es-MX' },
        text: 'en español (México)',
      },
    ]),
    ...(errorPath
      ? [
          {
            path: errorPath,
            headers: { 'accept-language': 'fr' },
            status: 500,
            text: "Exemple de contenu d'erreur renvoyé en français",
          },
        ]
      : []),
  ],
});

/** Every app of `examples/`, with what proves that it builds and answers. */
export const exampleApps: ExampleApp[] = [
  // Feature showcase
  createShowcaseApp({
    name: 'analog-app',
    framework: 'Analog',
    server: runNodeServer('dist/analog/server/index.mjs'),
  }),
  createShowcaseApp({
    name: 'angular-22-app',
    framework: 'Angular',
    server: runScriptWithPortArgument('preview'),
  }),
  createShowcaseApp({
    name: 'astro-app',
    framework: 'Astro',
    // Without the flag, Astro detaches the preview when an AI agent runs it
    server: runScriptWithPortArgument('preview', '--ignore-lock'),
    localeSwitch: {
      menu: 'button[aria-label="Change the language"]',
      option: 'a[data-locale="fr"]',
    },
  }),
  createShowcaseApp({
    name: 'nextjs-14-app',
    framework: 'Next.js',
    server: runScript('start'),
  }),
  createShowcaseApp({
    name: 'nextjs-15-app',
    framework: 'Next.js',
    server: runScript('start'),
  }),
  createShowcaseApp({
    name: 'nextjs-16-app',
    framework: 'Next.js',
    server: runScript('start'),
  }),
  createShowcaseApp({
    name: 'nuxt-4-app',
    framework: 'Nuxt',
    server: runNodeServer('.output/server/index.mjs'),
  }),
  createShowcaseApp({
    name: 'react-router-app',
    framework: 'React Router',
    server: runScript('start'),
  }),
  createShowcaseApp({
    name: 'react-router-fs-app',
    framework: 'React Router',
    server: runScript('start'),
  }),
  createShowcaseApp({
    name: 'remix-3-app',
    framework: 'Remix 3',
    server: runScript('start'),
    localeSwitch: {
      menu: 'button[aria-label="Change the language"]',
      option: 'a[hreflang="fr"]',
    },
  }),
  createShowcaseApp({
    name: 'solid-start-app',
    framework: 'SolidStart',
    server: runScript('start'),
  }),
  createShowcaseApp({
    name: 'sveltekit-app',
    framework: 'SvelteKit',
    server: runNodeServer('build'),
  }),
  createShowcaseApp({
    name: 'tanstack-start-app',
    framework: 'TanStack Start',
    server: runScript('start'),
  }),
  createShowcaseApp({
    name: 'tanstack-start-solid-app',
    framework: 'Solid',
    server: runScript('start'),
  }),
  ...(
    [
      ['vite-lit-app', 'Lit'],
      ['vite-preact-app', 'Preact'],
      ['vite-react-app', 'React'],
      ['vite-solid-app', 'Solid'],
      ['vite-svelte-app', 'Svelte'],
      ['vite-vue-app', 'Vue'],
    ] as const
  ).map(([name, framework]) =>
    createShowcaseApp({
      name,
      framework,
      server: VITE_PREVIEW,
      hasNotFoundStatus: false,
    })
  ),
  createShowcaseApp({
    name: 'vite-vanilla-app',
    englishText: 'Every Intlayer feature, in plain TypeScript',
    frenchText:
      'Toutes les fonctionnalités d’Intlayer, en TypeScript sans framework',
    server: VITE_PREVIEW,
    hasNotFoundStatus: false,
  }),

  // Compat adapters
  createCompatSinglePageApp({ name: 'compat-i18next-app' }),
  createCompatSinglePageApp({
    name: 'compat-lingui-app',
    extractionDirectories: ['src/locales'],
  }),
  createCompatSinglePageApp({
    name: 'compat-react-i18next-app',
    extractionDirectories: ['src/locales'],
  }),
  createCompatSinglePageApp({
    name: 'compat-react-intl-app',
    extractionDirectories: ['src/i18n'],
  }),
  createCompatSinglePageApp({
    name: 'compat-svelte-i18n-app',
    frenchText: 'Bonjour Ada, cette page utilise Intlayer',
  }),
  createCompatSinglePageApp({
    name: 'compat-use-intl-app',
    extractionDirectories: ['messages'],
  }),
  {
    name: 'compat-next-i18next',
    server: runScript('start'),
    requests: [
      { path: '/', lang: 'en', text: 'Hello, world!' },
      { path: '/fr', lang: 'fr', text: 'Bonjour le monde!' },
      { path: '/fr/about', text: 'Description de la page À propos' },
    ],
    browser: {
      path: '/about',
      initialText: 'About page description',
      switchedText: 'Description de la page À propos',
      localeSwitch: { option: 'nav a[href="/fr/about"]' },
    },
  },
  {
    name: 'compat-next-intl',
    server: runScript('start'),
    requests: [
      { path: '/', lang: 'en', text: 'Hello, world!' },
      { path: '/fr', lang: 'fr', text: 'Bonjour le monde!' },
      { path: '/fr/about', text: 'Description de la page À propos' },
    ],
    browser: {
      path: '/about',
      initialText: 'About page description',
      switchedText: 'Description de la page À propos',
      localeSwitch: { option: 'nav a[href="/fr/about"]' },
    },
  },
  {
    name: 'compat-ngx-translate-app',
    server: { directory: 'dist/compat-ngx-translate-app/browser' },
    requests: [{ path: '/' }],
    browser: {
      path: '/',
      initialText: 'Hello, Angular 22!',
      switchedText: 'Bonjour, Angular 22 !',
      localeSwitch: { select: '.locale-switcher select', value: 'fr' },
    },
  },
  {
    name: 'compat-nuxtjs-i18n-app',
    server: runNodeServer('.output/server/index.mjs'),
    requests: [
      { path: '/', text: 'Hello Ada, this Nuxt app keeps' },
      { path: '/fr', text: 'Bonjour Ada, cette application Nuxt garde' },
      { path: '/fr/about', text: 'À propos' },
    ],
    browser: {
      path: '/',
      initialText: 'Hello world',
      switchedText: 'Bonjour le monde',
      localeSwitch: { option: '.locale-switcher a[href="/fr"]' },
    },
  },
  {
    name: 'compat-vue-i18n-app',
    extractionDirectories: ['locales'],
    server: VITE_PREVIEW,
    requests: [{ path: '/' }],
    browser: {
      path: '/en',
      initialText: 'View Results',
      switchedText: 'Voir les résultats',
      localeSwitch: { select: 'select', value: 'fr' },
    },
  },

  // Backends
  createBackendApp({
    name: 'adonis-app',
    paths: ['/t_example', '/getIntlayer_example', '/getDictionary_example'],
  }),
  createBackendApp({ name: 'elysia-app', paths: ['/'] }),
  createBackendApp({
    name: 'express-app',
    buildCommands: [BUILD_CI_COMMAND],
    paths: ['/', '/getIntlayer', '/getDictionary'],
    errorPath: '/error',
  }),
  createBackendApp({
    name: 'fastify-app',
    buildCommands: [BUILD_CI_COMMAND],
    paths: ['/', '/getIntlayer', '/getDictionary'],
    errorPath: '/error',
  }),
  createBackendApp({
    name: 'hono-app',
    paths: ['/', '/getIntlayer', '/getDictionary'],
    errorPath: '/error',
  }),
  {
    name: 'htmx-app',
    server: runScript('start'),
    requests: [
      { path: '/', lang: 'en', text: 'Items in your cart: 0' },
      {
        path: '/',
        headers: { 'accept-language': 'fr' },
        lang: 'fr',
        text: 'Articles dans votre panier : 0',
      },
      {
        path: '/cart/items',
        method: 'POST',
        form: { itemCount: '1' },
        headers: { cookie: 'INTLAYER_LOCALE=es' },
        text: 'Artículos en tu carrito: 2',
      },
      {
        path: '/locale',
        method: 'POST',
        form: { locale: 'fr', itemCount: '3' },
        text: 'Articles dans votre panier : 3',
      },
    ],
  },
  {
    name: 'nest-app',
    server: runScript('start:prod'),
    requests: [
      { path: '/', text: 'Hello World!' },
      {
        path: '/',
        headers: { 'accept-language': 'fr' },
        text: 'Bonjour le monde !',
      },
      {
        path: '/',
        headers: { cookie: 'INTLAYER_LOCALE=es' },
        text: '¡Hola Mundo!',
      },
    ],
  },

  // Other setups
  {
    name: 'angular-19-app',
    server: { directory: 'dist/angular-app/browser' },
    requests: [{ path: '/' }],
    browser: {
      path: '/',
      initialText: 'This is a sample app',
      switchedText: 'Ceci est une application exemple',
      localeSwitch: { select: '.locale-switcher select', value: 'fr' },
    },
  },
  {
    name: 'json-sync',
    buildCommands: [['bun', 'x', 'intlayer', 'build']],
    outputs: [
      {
        file: '.intlayer/dictionary/home.json',
        texts: ['Welcome to Our Platform', 'Bienvenue sur Notre Plateforme'],
      },
    ],
  },
  {
    name: 'next-15-next-intl-app',
    server: runScript('start'),
    requests: [
      { path: '/', lang: 'en', text: 'This is the home page.' },
      { path: '/es', lang: 'es', text: 'Esta es la página de inicio.' },
    ],
    browser: {
      path: '/',
      initialText: 'This is the home page.',
      switchedText: 'Esta es la página de inicio.',
      localeSwitch: { option: 'a[href="/es"]' },
    },
  },
  {
    name: 'next-no-lolale-path',
    server: runScript('start'),
    requests: [
      { path: '/', lang: 'en', text: 'To get started, edit the page.tsx' },
      {
        path: '/?locale=fr',
        lang: 'fr',
        text: 'Pour commencer, modifiez le fichier page.tsx.',
      },
    ],
    browser: {
      path: '/',
      initialText: 'To get started, edit the page.tsx file.',
      switchedText: 'Pour commencer, modifiez le fichier page.tsx.',
      localeSwitch: {
        menu: 'button[aria-expanded]',
        option: 'li button:has([lang="fr"])',
      },
    },
  },
  {
    name: 'react-app',
    server: { directory: 'build' },
    requests: [{ path: '/' }],
    browser: {
      path: '/',
      initialText: 'Learn React',
      switchedText: 'Apprendre React',
      localeSwitch: { option: 'button[aria-label$=" fr"]' },
    },
  },
  {
    name: 'vanilla-js-app',
    skipReason:
      '`intlayer standalone` bundles the packages published on npm, not those of the workspace',
    buildCommands: [
      ['bun', 'x', 'intlayer', 'build'],
      [
        'bun',
        'x',
        'intlayer',
        'standalone',
        '--packages',
        'intlayer',
        'vanilla-intlayer',
        '--outfile',
        './dist/intlayer-bundle.js',
      ],
    ],
    server: { directory: '.' },
    requests: [{ path: '/' }],
    browser: {
      path: '/',
      initialText: 'Hello from Vanilla JS + Intlayer!',
      switchedText: 'Bonjour depuis Vanilla JS + Intlayer !',
      localeSwitch: { select: '#lang-select', value: 'fr' },
    },
  },
];
