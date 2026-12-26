import { esmOptions, cjsOptions, options } from '@utils/tsdown-config';
import { defineConfig } from 'tsdown';

/**
 * `standalone` is one file: it runs without a bundler, where the entry points
 * of `@intlayer/core` cannot be loaded, as they also read the configuration.
 */
const standaloneOptions = {
  entry: ['src/standalone.ts'],
  unbundle: false,
  clean: false,
  deps: { alwaysBundle: [/^@intlayer\//] },
};

export default defineConfig([
  ...options.map((option) => ({
    ...option,
    // Its types are built with the others
    entry:
      option === esmOptions || option === cjsOptions
        ? [...(option.entry as string[]), '!src/standalone.ts']
        : option.entry,
  })),
  { ...esmOptions, ...standaloneOptions },
  { ...cjsOptions, ...standaloneOptions },
]);
