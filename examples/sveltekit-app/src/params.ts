import { defineParams } from '@sveltejs/kit/params';
import { validatePrefix } from 'intlayer';

/**
 * Matchers of the route params. `[[locale=locale]]` only matches the
 * prefix of a declared locale: `/fr` renders the page in French, `/nope` is a 404.
 */
export const params = defineParams({
  locale: (param) => validatePrefix(param).localePrefix,
});
