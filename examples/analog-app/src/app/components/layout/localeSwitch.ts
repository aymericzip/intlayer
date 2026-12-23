import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { useLocale } from 'angular-intlayer';
import { getLocalizedUrl } from 'intlayer';

/**
 * `useLocale` whose `setLocale` also moves to the localized URL of the current
 * page: the route then hands the new locale to the page. The URL keeps its
 * hash, and `scroll: 'manual'` keeps the scroll position: without it, anchor
 * scrolling jumps to the card of the hash. Call it in a constructor or a field
 * initializer.
 */
export const injectLocaleSwitch = () => {
  const router = inject(Router);

  return useLocale({
    onLocaleChange: (locale) =>
      router.navigateByUrl(getLocalizedUrl(router.url, locale), {
        scroll: 'manual',
      }),
  });
};
