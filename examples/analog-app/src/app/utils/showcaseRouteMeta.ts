import type { MetaTag, RouteMeta } from '@analogjs/router';
import type { ActivatedRouteSnapshot, ParamMap } from '@angular/router';
import { defaultLocale, type LocalesValues, validatePrefix } from 'intlayer';
import { getShowcaseHead } from './getShowcaseHead';
import {
  getNotFoundTitle,
  NOT_FOUND_META_TAGS,
  respondNotFound,
} from './notFoundRouteMeta';

/**
 * Whether the `:locale` param of `[locale].page.ts` names a locale. The route
 * matches any first segment: `/about` is a 404.
 */
export const isLocaleParam = (paramMap: ParamMap): boolean =>
  validatePrefix(paramMap.get('locale')).localePrefix !== undefined;

/**
 * Locale of a showcase route: its `:locale` param (`/fr`), else the default
 * locale (`/`, which has no prefix).
 */
export const getRouteLocale = (paramMap: ParamMap): LocalesValues =>
  isLocaleParam(paramMap)
    ? (paramMap.get('locale') as LocalesValues)
    : defaultLocale;

/**
 * `<meta>` tags of the showcase page in the locale of the route. Analog keeps
 * one tag per `name` or `property`; the 18 `og:locale:alternate` tags and the
 * `<link>` tags are set by `injectShowcaseLinks`.
 */
const getShowcaseMetaTags = (paramMap: ParamMap): MetaTag[] => {
  const head = getShowcaseHead(getRouteLocale(paramMap));

  return [
    { name: 'description', content: head.description },
    { property: 'og:type', content: 'website' },
    { property: 'og:site_name', content: 'Intlayer' },
    { property: 'og:title', content: head.title },
    { property: 'og:description', content: head.description },
    { property: 'og:url', content: head.canonicalUrl },
    { property: 'og:locale', content: head.openGraphLocale },
    { name: 'twitter:card', content: 'summary' },
  ];
};

/**
 * Route metadata of `index.page.ts` (`/`): the localized `<title>` and
 * `<meta>` tags, resolved on the server render and again on each client
 * navigation.
 */
export const showcaseRouteMeta = {
  title: (route) => getShowcaseHead(getRouteLocale(route.paramMap)).title,
  meta: (route) => getShowcaseMetaTags(route.paramMap),
} satisfies RouteMeta;

const isUnknownLocale = (route: ActivatedRouteSnapshot): boolean =>
  !isLocaleParam(route.paramMap);

/**
 * Route metadata of `[locale].page.ts` (`/fr`, `/he-IL`…). The same head as
 * `/` for a locale; for another segment (`/about`), the head of the 404 page
 * and a 404 status.
 */
export const localeRouteMeta = {
  title: (route, state) =>
    isUnknownLocale(route)
      ? getNotFoundTitle(state.url)
      : getShowcaseHead(getRouteLocale(route.paramMap)).title,
  meta: (route) =>
    isUnknownLocale(route)
      ? NOT_FOUND_META_TAGS
      : getShowcaseMetaTags(route.paramMap),
  canActivate: [(route) => !isUnknownLocale(route) || respondNotFound()],
} satisfies RouteMeta;
