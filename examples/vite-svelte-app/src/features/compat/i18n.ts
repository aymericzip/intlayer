import { init } from '@intlayer/svelte-i18n';

/**
 * The svelte-i18n setup of an app, unchanged: no `register()` or
 * `addMessages()`, the messages come from the Intlayer dictionaries, and
 * `$locale` follows the locale of `svelte-intlayer`.
 *
 * `ignoreTag: false` lets the tag functions of `values` render the `<bold>`
 * tag of the rich message; by default, tags stay literal text.
 */
init({ fallbackLocale: 'en', ignoreTag: false });
