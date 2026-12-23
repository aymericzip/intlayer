import { useLocation, useNavigate } from '@solidjs/router';
import { getLocalizedUrl } from 'intlayer';
import { useLocale } from 'solid-intlayer';

/**
 * Puts `hash` back on the URL once the router has written `localizedUrl`. The
 * router writes the history at the end of its transition, which can wait for
 * the dictionaries of the new locale.
 */
const restoreHashAfterNavigation = (localizedUrl: string, hash: string) => {
  const { pathname, search } = new URL(localizedUrl, window.location.origin);

  const restoreWhenNavigated = () => {
    if (window.location.pathname !== pathname) {
      requestAnimationFrame(restoreWhenNavigated);
      return;
    }

    history.replaceState(history.state, '', `${pathname}${search}${hash}`);
  };

  requestAnimationFrame(restoreWhenNavigated);
};

/**
 * `useLocale` whose `setLocale` also moves to the localized URL of the current
 * page: the root layout then hands the new locale to `IntlayerProvider`.
 */
export const useLocaleSwitch = () => {
  const location = useLocation();
  const navigate = useNavigate();

  return useLocale({
    onLocaleChange: (locale) => {
      // From the browser: plain `#card` anchors bypass the router
      const { hash } = window.location;
      const localizedUrl = getLocalizedUrl(
        `${location.pathname}${location.search}`,
        locale
      );

      // Same page in another language: stay in place. The router scrolls to
      // the hash target even with `scroll: false`, so navigate without it
      navigate(localizedUrl, { scroll: false });

      if (hash) restoreHashAfterNavigation(localizedUrl, hash);
    },
  });
};
