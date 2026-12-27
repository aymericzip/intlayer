import {
  type CompatIntegration,
  createCompatIntegration,
} from './createCompatIntegration';

export type { CompatIntegration } from './createCompatIntegration';

/**
 * Serves `i18next` imports from `@intlayer/i18next`. Replaces `intlayer()`.
 *
 * @example
 * ```ts
 * // astro.config.ts
 * import { i18next } from 'astro-intlayer/compat';
 * import { defineConfig } from 'astro/config';
 *
 * export default defineConfig({
 *   integrations: [i18next()],
 * });
 * ```
 */
export const i18next: CompatIntegration =
  createCompatIntegration('@intlayer/i18next');

/** Serves `react-i18next` and `i18next` imports from their adapters. */
export const reactI18next: CompatIntegration = createCompatIntegration(
  '@intlayer/react-i18next'
);

/** Serves `react-intl` imports from `@intlayer/react-intl`. */
export const reactIntl: CompatIntegration = createCompatIntegration(
  '@intlayer/react-intl'
);

/** Serves `use-intl` imports from `@intlayer/use-intl`. */
export const useIntl: CompatIntegration =
  createCompatIntegration('@intlayer/use-intl');

/**
 * Serves `@lingui/core` and `@lingui/react` imports from `@intlayer/lingui`.
 * The Lingui macro plugin still has to run in your React integration.
 */
export const lingui: CompatIntegration =
  createCompatIntegration('@intlayer/lingui');

/** Serves `vue-i18n` imports from `@intlayer/vue-i18n`. */
export const vueI18n: CompatIntegration =
  createCompatIntegration('@intlayer/vue-i18n');

/** Serves `svelte-i18n` imports from `@intlayer/svelte-i18n`. */
export const svelteI18n: CompatIntegration = createCompatIntegration(
  '@intlayer/svelte-i18n'
);
