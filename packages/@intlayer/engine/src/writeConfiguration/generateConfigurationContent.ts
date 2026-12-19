import {
  BUILT_CONFIG_KEYS,
  toBuiltConfiguration,
} from '@intlayer/config/utils';
import type { IntlayerConfig } from '@intlayer/types/config';

/**
 * Generates the source of the `.intlayer/config/configuration.{mjs,cjs}` file
 * that bundler integrations alias `@intlayer/config/built` to.
 *
 * The emitted named exports are derived from {@link BUILT_CONFIG_KEYS}, the same
 * canonical list `built.ts` uses, so the aliased file always exposes exactly the
 * exports consumers import — preventing `MISSING_EXPORT` errors when a new
 * configuration section (e.g. `analytics`) is added. Each section is its own
 * `const`, so an ESM bundle keeps only the sections it imports.
 *
 * ## Why secrets are never emitted
 *
 * This file is what a bundle *inlines*. Every framework integration installs the
 * same alias for the client and the server build, a dev server serves the file
 * whole, and a CommonJS bundle keeps every export. `auth.clientSecret` and
 * `ai.apiKey` are therefore stripped here, through {@link toBuiltConfiguration},
 * rather than in each integration: a per-bundler fix only protects the bundlers
 * we patched, while stripping them at the source protects every consumer,
 * including ones that build their own alias.
 *
 * Server-side code reads the client secret from `@intlayer/config/secrets`,
 * whose `browser` export condition resolves to an empty stub in browser builds.
 *
 * @param configuration - The fully resolved Intlayer configuration.
 * @param format - Module format to emit (`esm` for `.mjs`, `cjs` for `.cjs`).
 * @returns The file content as a string.
 */
export const generateConfigurationContent = (
  configuration: IntlayerConfig,
  format: 'cjs' | 'esm'
): string => {
  let fileContent = '';

  const builtConfiguration = toBuiltConfiguration(configuration);

  for (const key of BUILT_CONFIG_KEYS) {
    const value = builtConfiguration[key];
    fileContent += `const ${key} = ${JSON.stringify(value, null, 2)};\n`;
  }

  if (format === 'esm') {
    fileContent += `\nexport { ${BUILT_CONFIG_KEYS.join(', ')} };\n`;
  } else {
    fileContent += '\n';
    for (const key of BUILT_CONFIG_KEYS) {
      fileContent += `module.exports.${key} = ${key};\n`;
    }
  }

  return fileContent;
};
