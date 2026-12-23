import { getLocalizedUrl } from 'intlayer';
import { useLocale } from 'svelte-intlayer';

/** Switch in place so the cards keep their state, scroll and URL fragment. */
export const useLocaleSwitch = () =>
  useLocale({
    onLocaleChange: (locale) => {
      const { pathname, search, hash } = location;
      const url = getLocalizedUrl(`${pathname}${search}${hash}`, locale);
      history.pushState(history.state, '', url);
    },
  });
