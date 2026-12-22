import { useLocation, useNavigate } from '@solidjs/router';
import { getLocalizedUrl } from 'intlayer';
import { useLocale } from 'solid-intlayer';
import { onSettled } from 'solid-js';

/**
 * `useLocale` whose `setLocale` also moves to the localized URL of the current
 * page: the route then hands the new locale to `IntlayerProvider`.
 */
export const useLocaleSwitch = () => {
  const location = useLocation();
  const navigate = useNavigate();

  return useLocale({
    onLocaleChange: (locale) => {
      // Read from the browser: the router location loses the hash put back below
      const { hash } = window.location;
      const { scrollY } = window;
      const localizedUrl = getLocalizedUrl(
        `${location.pathname}${location.search}`,
        locale
      );

      // Same page in another language: stay in place. The router scrolls to
      // the hash target even with `scroll: false`, so navigate without the
      // hash and put it back once the navigation has landed
      navigate(localizedUrl, { scroll: false });

      onSettled(() => {
        if (window.location.pathname + window.location.search !== localizedUrl)
          return;

        if (hash)
          history.replaceState(history.state, '', `${localizedUrl}${hash}`);
        // Reflow of the translated cards can move the browser's scroll anchor.
        window.scrollTo({ top: scrollY, behavior: 'instant' });
      });
    },
  });
};
