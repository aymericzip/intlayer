import type { RouterConfig } from '@nuxt/schema';
import { getPathWithoutLocale } from 'intlayer';

/**
 * Keeps the scroll position when only the locale or the query of the URL
 * changes (`/fr` to `/es`, same hash): the reader stays on the card they are
 * reading. Other navigations go back to their saved position, to their hash,
 * or to the top.
 */
export default {
  scrollBehavior: (to, from, savedPosition) => {
    if (savedPosition) return savedPosition;

    const isSamePage =
      to.hash === from.hash &&
      getPathWithoutLocale(to.path) === getPathWithoutLocale(from.path);

    if (isSamePage) return false;
    if (to.hash) return { el: to.hash };

    return { top: 0 };
  },
} satisfies RouterConfig;
