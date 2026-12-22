import { getLocalizedUrl } from 'intlayer';
import { useLocale } from 'react-intlayer';
import { useLocation, useNavigate } from 'react-router-dom';

/**
 * `useLocale` whose `setLocale` also moves to the localized URL of the current
 * page: the route then hands the new locale to `IntlayerProvider`.
 */
export const useLocaleSwitch = () => {
  const { pathname, search, hash } = useLocation();
  const navigate = useNavigate();

  return useLocale({
    onLocaleChange: (locale) =>
      navigate(getLocalizedUrl(`${pathname}${search}${hash}`, locale)),
  });
};
