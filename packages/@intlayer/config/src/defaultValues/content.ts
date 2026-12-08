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

export const EXCLUDED_PATHS = [
  '**/node_modules/**',
  '**/dist/**',
  '**/build/**',
  '**/.intlayer/**',
  '**/.next/**',
  '**/.nuxt/**',
  '**/.expo/**',
  '**/.vercel/**',
  '**/.turbo/**',
  '**/.tanstack/**',
  '**/.output/**',
  '**/.svelte-kit/**',
  '**/*.test.*',
  '**/*.spec.*',
];

export const CONTENT_DIR = ['.'];

export const CODE_DIR = ['.'];

export const I18NEXT_DICTIONARIES_DIR = 'i18next_resources';

export const REACT_INTL_MESSAGES_DIR = 'intl_messages';

export const WATCH = true;
