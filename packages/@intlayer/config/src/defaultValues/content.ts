/** Extensions of the content declaration files. */
export const FILE_EXTENSIONS = [
  '.content.ts',
  '.content.js',
  '.content.cjs',
  '.content.mjs',
  '.content.json',
  '.content.json5',
  '.content.jsonc',
  '.content.tsx',
  '.content.jsx',
  '.content.md',
  '.content.mdx',
  '.content.yaml',
  '.content.yml',
];

/** Dependencies, build outputs and caches: never project sources. */
export const EXCLUDED_DIRECTORIES = [
  'node_modules',
  'dist',
  'build',
  'out',
  '.intlayer',
  '.next',
  '.open-next',
  '.nuxt',
  '.nitro',
  '.output',
  '.expo',
  '.vercel',
  '.netlify',
  '.wrangler',
  '.turbo',
  '.tanstack',
  '.vinxi',
  '.react-router',
  '.svelte-kit',
  '.angular',
  '.astro',
  '.docusaurus',
  'storybook-static',
  '.cache',
  '.parcel-cache',
  '.git',
];

export const EXCLUDED_PATHS = [
  ...EXCLUDED_DIRECTORIES.map((directory) => `**/${directory}/**`),
  '**/*.test.*',
  '**/*.spec.*',
];

export const CODE_DIR = ['.'];

export const I18NEXT_DICTIONARIES_DIR = 'i18next_resources';

export const REACT_INTL_MESSAGES_DIR = 'intl_messages';

export const WATCH = true;
