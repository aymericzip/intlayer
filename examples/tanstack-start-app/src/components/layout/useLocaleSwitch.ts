import { useLocation } from '@tanstack/react-router';
import { getPathWithoutLocale } from 'intlayer';
import { useLocale } from 'react-intlayer';
import { useLocalizedNavigate } from '../../hooks/useLocalizedNavigate';

/**
 * `useLocale` whose `setLocale` also moves to the localized URL of the current
 * page: the route then hands the new locale to `IntlayerProvider`. The query
 * string, the hash and the scroll position are kept.
 */
export const useLocaleSwitch = () => {
  const pathname = useLocation({ select: (location) => location.pathname });
  const navigate = useLocalizedNavigate();

  return useLocale({
    onLocaleChange: (locale) =>
      navigate({
        to: getPathWithoutLocale(pathname),
        locale,
        search: true,
        hash: true,
        resetScroll: false,
        hashScrollIntoView: false,
      }),
  });
};
