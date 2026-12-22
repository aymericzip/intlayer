import { useNavigate } from '@tanstack/react-router';
import { useMemo } from 'react';
import { useLocale } from 'react-intlayer';
import { localize } from 'react-intlayer/navigation';

/**
 * TanStack Router's `navigate` for the current locale: `to` takes routes with
 * or without their `/{-$locale}` prefix. Pass `locale` to go to another one.
 */
export const useLocalizedNavigate = () => {
  const navigate = useNavigate();
  const { locale } = useLocale();

  return useMemo(
    () => localize(navigate, { locale, prefix: '{-$locale}' }),
    [navigate, locale]
  );
};
