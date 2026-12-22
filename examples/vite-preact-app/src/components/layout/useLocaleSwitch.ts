import { getLocalizedUrl } from 'intlayer';
import { useLocale } from 'preact-intlayer';
import { useLocation } from 'preact-iso';

/**
 * `useLocale` whose `setLocale` also moves to the localized URL of the current
 * page: the route then hands the new locale to `IntlayerProvider`.
 */
export const useLocaleSwitch = () => {
  const { route } = useLocation();

  return useLocale({
    onLocaleChange: (locale) => {
      const { pathname, search, hash } = window.location;
      const localizedUrl = getLocalizedUrl(
        `${pathname}${search}${hash}`,
        locale
      );

      // `route` scrolls to the top when it adds the history entry itself: add
      // it here, then replace it, so the reader stays at the same place
      history.pushState(null, '', localizedUrl);
      route(localizedUrl, true);
    },
  });
};
