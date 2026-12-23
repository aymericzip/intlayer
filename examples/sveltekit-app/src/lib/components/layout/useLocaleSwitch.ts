import { goto } from '$app/navigation';
import { page } from '$app/state';
import { getLocalizedUrl } from 'intlayer';
import { useLocale } from 'svelte-intlayer';

/**
 * Remember the choice and go to the page of the locale with the client
 * router. `reset: false` keeps the scroll position and the focus; the query
 * and the hash are carried over once.
 */
export const useLocaleSwitch = () =>
  useLocale({
    onLocaleChange: (locale) => {
      const { pathname, search, hash } = page.url;

      void goto(`${getLocalizedUrl(`${pathname}${search}`, locale)}${hash}`, {
        reset: false,
      });
    },
  });
