import {
  defaultLocale,
  getPathWithoutLocale,
  type LocalesValues,
  validatePrefix,
} from 'intlayer';
import { data, redirect } from 'react-router';

type LocaleRouteArgs = {
  /** The optional `($locale)` segment of the route file name. */
  params: { locale?: string };
  request: Request;
};

/**
 * Locale of a `($locale)` route, for its loader. The default locale has no
 * prefix: `/en` moves to `/`. Any other unknown first segment is a 404.
 */
export const getRouteLocale = ({
  params,
  request,
}: LocaleRouteArgs): LocalesValues => {
  const { localePrefix } = validatePrefix(params.locale);

  if (params.locale === defaultLocale && !localePrefix) {
    const { pathname, search } = new URL(request.url);

    throw redirect(`${getPathWithoutLocale(pathname)}${search}`, 301);
  }

  if (localePrefix !== params.locale) throw data(null, { status: 404 });

  return localePrefix ?? defaultLocale;
};
