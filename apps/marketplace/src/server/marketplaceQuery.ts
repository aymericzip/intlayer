import {
  type GetMarketplaceQuery,
  isReviewerCategory,
  type MarketplaceFilters,
} from '#/types/reviewer';
import { getNumberParam } from './http';

/** Locale filter of a query string; `undefined` when absent or too long. */
const getLocaleParam = (
  searchParams: URLSearchParams,
  name: string
): string | undefined => {
  const value = searchParams.get(name)?.trim();

  return value && value.length <= 35 ? value : undefined;
};

/** Marketplace filters of a query string (`?categories=` may repeat). */
export const getMarketplaceFilters = (
  searchParams: URLSearchParams
): MarketplaceFilters => {
  const categories = searchParams
    .getAll('categories')
    .filter(isReviewerCategory);

  return {
    fromLocale: getLocaleParam(searchParams, 'fromLocale'),
    toLocale: getLocaleParam(searchParams, 'toLocale'),
    minRating: getNumberParam(searchParams, 'minRating'),
    categories: categories.length ? categories : undefined,
  };
};

/** Marketplace filters and price range of a query string. */
export const getMarketplaceQuery = (
  searchParams: URLSearchParams
): GetMarketplaceQuery => ({
  ...getMarketplaceFilters(searchParams),
  minPricePerHour: getNumberParam(searchParams, 'minPricePerHour'),
  maxPricePerHour: getNumberParam(searchParams, 'maxPricePerHour'),
});
