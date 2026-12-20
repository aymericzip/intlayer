import { useNavigate } from '@tanstack/react-router';
import { useMemo } from 'react';
import { useLocale } from 'react-intlayer';
import { localize } from 'react-intlayer/navigation';
import { LOCALE_ROUTE } from '#components/Link/Link';

/**
 * TanStack Router's `navigate` for the current locale: `to` takes routes with
 * or without their `/{-$locale}` prefix (`'/dashboard'`), and replaces the
 * locale a path already carries (`'/es/dashboard'`).
 */
export const useLocalizedNavigate = () => {
  const navigate = useNavigate();
  const { locale } = useLocale();

  return useMemo(
    () => localize(navigate, { locale, prefix: LOCALE_ROUTE }),
    [navigate, locale]
  );
};
