import { useLocale } from 'next-intlayer';
import { useRouter } from 'next/navigation';

/**
 * `useLocale` whose `setLocale` moves to the localized URL of the page, keeps
 * its hash and keeps the scroll position: `scroll: false` also stops the jump
 * to the hash target. `setLocale` alone navigates too: `onChange` is only
 * needed to pass options to the Next.js router.
 */
export const useLocaleSwitch = () => {
  const router = useRouter();

  return useLocale({
    onChange: ({ path }) => {
      // A search-only navigation can select a post without changing the path.
      const { pathname } = new URL(path, window.location.origin);
      const { search, hash } = window.location;
      router.push(`${pathname}${search}${hash}`, { scroll: false });
    },
  });
};
