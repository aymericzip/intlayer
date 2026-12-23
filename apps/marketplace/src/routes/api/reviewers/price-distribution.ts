import { createFileRoute } from '@tanstack/react-router';
import { jsonResponse } from '#/server/http';
import { getMarketplaceFilters } from '#/server/marketplaceQuery';
import { findPriceDistribution } from '#/server/reviewers';

export const Route = createFileRoute('/api/reviewers/price-distribution')({
  server: {
    handlers: {
      /** Price histogram of the listed reviewers matching the filters. */
      GET: async ({ request }) =>
        jsonResponse(
          await findPriceDistribution(
            getMarketplaceFilters(new URL(request.url).searchParams)
          )
        ),
    },
  },
});
