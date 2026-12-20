import { EXCLUDED_DIRECTORIES } from './content';

export const BUILD_MODE = 'auto';

export const OPTIMIZE = undefined;

export const TRAVERSE_PATTERN = [
  // Included files to parse
  '**/*.{tsx,ts,js,mjs,cjs,jsx,vue,svelte,astro}',

  // Excluded paths
  ...EXCLUDED_DIRECTORIES.map((directory) => `!**/${directory}/**`),
  '!**/*.config.*',
  '!**/*.test.*',
  '!**/*.spec.*',
  '!**/*.stories.*',
  '!**/*.d.ts',
  '!**/*.d.ts.map',
  '!**/*.map',
];

export const OUTPUT_FORMAT: ('cjs' | 'esm')[] = ['esm', 'cjs'];

export const CACHE = true;

export const TYPE_CHECKING = false;

export const MINIFY = false;

export const PURGE = false;

export const CHUNK_GROUPING = true;

export const DICTIONARIES_PRELOAD = true;
