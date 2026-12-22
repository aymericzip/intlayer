import { getLocalizedUrl } from 'intlayer';
import { useLocale } from 'vue-intlayer';
import { useRoute, useRouter } from 'vue-router';

/**
 * `useLocale` whose `setLocale` also moves to the localized URL of the current
 * page: the route guard then hands the new locale to the Intlayer client.
 * Only the path is localized; the query and the hash are kept as they are.
 * The router has no `scrollBehavior`, so the page keeps its scroll position.
 */
export const useLocaleSwitch = () => {
  const route = useRoute();
  const router = useRouter();

  return useLocale({
    onLocaleChange: (locale) =>
      router.push({
        path: getLocalizedUrl(route.path, locale),
        query: route.query,
        hash: route.hash,
      }),
  });
};
