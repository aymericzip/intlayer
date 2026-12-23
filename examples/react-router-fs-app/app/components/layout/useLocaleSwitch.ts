import { getLocalizedUrl } from 'intlayer';
import { useLocale } from 'react-intlayer';
import { useLocation, useNavigate } from 'react-router';

/**
 * `useLocale` whose `setLocale` also moves to the localized URL of the current
 * page, at the same scroll position: the root layout then hands the new locale
 * to `IntlayerProvider`.
 */
export const useLocaleSwitch = () => {
  const { pathname, search } = useLocation();
  const navigate = useNavigate();

  return useLocale({
    onLocaleChange: async (locale) => {
      const { hash } = window.location;

      await navigate(getLocalizedUrl(`${pathname}${search}`, locale), {
        preventScrollReset: true,
      });

      // React Router scrolls to the hash of a new URL, even with
      // `preventScrollReset`: put it back once the navigation is over
      if (hash) window.history.replaceState(window.history.state, '', hash);
    },
  });
};
