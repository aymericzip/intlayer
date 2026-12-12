import { useNavigate } from '@tanstack/react-router';
import type { StripRoutePrefix } from 'intlayer';
import { useMemo } from 'react';
import { useLocale } from 'react-intlayer';
import { localize } from 'react-intlayer/navigation';
import { LOCALE_ROUTE } from '~/components/Link/Link';
import type { FileRouteTypes } from '~/routeTree.gen';

/** A route without its `/{-$locale}` prefix, or any computed path. */
export type LocalizedTo =
  | StripRoutePrefix<FileRouteTypes['to'], typeof LOCALE_ROUTE>
  | (string & {});

/** TanStack Router's `navigate`, taking routes without their locale prefix. */
export type LocalizedNavigate = (
  options: { to?: LocalizedTo } & Record<string, unknown>
) => ReturnType<ReturnType<typeof useNavigate>>;

/**
 * TanStack Router's `navigate` for the current locale. No route `prefix`:
 * paths go through `getLocalizedUrl`, which applies the `routing.rewrite`
 * slugs (`'/doc/releases/v8'` → `'/fr/doc/sorties/v8'`).
 */
export const useLocalizedNavigate = (): LocalizedNavigate => {
  const navigate = useNavigate();
  const { locale } = useLocale();

  return useMemo(
    () => localize(navigate, { locale }) as LocalizedNavigate,
    [navigate, locale]
  );
};
