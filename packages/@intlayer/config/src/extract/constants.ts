/**
 * Attributes that should be extracted as translatable strings from JSX/HTML elements.
 * This is the single source of truth shared across all Intlayer compiler packages
 * (@intlayer/babel, vue-intlayer/compiler, svelte-intlayer/compiler, @intlayer/engine)
 * and the `eslint-plugin-intlayer` `no-raw-text` rule.
 */
export const ATTRIBUTES_TO_EXTRACT = [
  'title',
  'description',
  'placeholder',
  'alt',
  'aria-label',
  'label',
] as const;
