import { getLocalizedUrl } from 'intlayer';
import { useLocale } from 'vue-intlayer';
import { navigateTo, useRoute } from '#imports';

/**
 * `useLocale` whose `setLocale` also moves to the localized URL of the current
 * page: the `nuxt-intlayer` plugin then hands the new locale to the Intlayer
 * client.
 * Only the path is localized; the query and the hash are kept as they are.
 * `app/router.options.ts` keeps the scroll position.
 */
export const useLocaleSwitch = () => {
  const route = useRoute();

  return useLocale({
    onLocaleChange: (locale) =>
      navigateTo({
        path: getLocalizedUrl(route.path, locale),
        query: route.query,
        hash: route.hash,
      }),
  });
};
