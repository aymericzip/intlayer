import { useLocation } from '@tanstack/solid-router';
import { getPathWithoutLocale } from 'intlayer';
import { useLocale } from 'solid-intlayer';
import { useNavigate } from '../LocalizedLink';

/**
 * `useLocale` whose `setLocale` also moves to the localized URL of the current
 * page: the route then hands the new locale to `IntlayerProvider`. The query
 * string, the hash and the scroll position are kept.
 */
export const useLocaleSwitch = () => {
  const location = useLocation();
  const navigate = useNavigate();

  return useLocale({
    onLocaleChange: (locale) =>
      navigate({
        to: getPathWithoutLocale(location().pathname),
        locale,
        search: true,
        hash: true,
        resetScroll: false,
        hashScrollIntoView: false,
      }),
  });
};
