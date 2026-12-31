import { Loader } from '@intlayer/design-system/loader';
import {
  Marketplace_Dashboard_Path,
  Marketplace_Reviewer_Path,
} from '@intlayer/design-system/routes';
import type { FC } from 'react';
import { useState } from 'react';
import { useIntlayer } from 'react-intlayer';
import { EmptyState } from '#components/EmptyState/EmptyState';
import { Link } from '#components/Link/Link';
import { ListPagination } from '#components/ListPagination/ListPagination';
import { ReviewerProfileCard } from '#components/ReviewerDashboardPage/ReviewerProfileCard';
import { useFormatPrice } from '#hooks/useFormatPrice';
import { useGetReviewerMarketplace } from '#hooks/useReviewerAPI';
import type { ReviewerFiltersValue } from './ReviewerFilters';
import { ReviewerFilters } from './ReviewerFilters';

const PAGE_SIZE = 20;

export const ReviewerMarketplacePage: FC = () => {
  const {
    title,
    description,
    noReviewersFound,
    filtersAriaLabel,
    resultsAriaLabel,
    loadingAriaLabel,
    reviewersFound,
    getListedButton,
  } = useIntlayer('find-reviewer-page');
  const { viewProfileLabel } = useIntlayer('reviewer-card');
  const formatPrice = useFormatPrice();
  const [filters, setFilters] = useState<ReviewerFiltersValue>({});
  const [page, setPage] = useState(1);

  const { data, isLoading } = useGetReviewerMarketplace({
    ...filters,
    page,
    pageSize: PAGE_SIZE,
  });

  const reviewers = data?.data ?? [];

  const handleFilterChange = (newFilters: ReviewerFiltersValue) => {
    setFilters(newFilters);
    setPage(1); // reset to first page on filter change
  };

  return (
    <div className="mx-auto flex w-full max-w-7xl flex-1 flex-col px-4 pb-16 md:px-8">
      <header className="flex flex-col items-center gap-6 pt-16 pb-12 text-center md:pt-24 md:pb-16">
        <h1 className="text-5xl leading-[1.05] font-medium text-balance [word-break:auto-phrase] text-foreground md:text-7xl">
          {title}
        </h1>
        <p className="max-w-xl text-lg leading-relaxed text-balance text-muted-foreground">
          {description}
        </p>
        <Link
          to={Marketplace_Dashboard_Path}
          variant="button"
          color="text"
          size="lg"
          roundedSize="full"
          label={getListedButton.value}
          signal="get_listed_click"
        >
          {getListedButton}
        </Link>
      </header>

      <div className="flex flex-1 flex-col gap-8 lg:flex-row">
        <aside
          aria-label={filtersAriaLabel.value}
          className="w-full shrink-0 lg:w-80"
        >
          <ReviewerFilters value={filters} onChange={handleFilterChange} />
        </aside>

        <section
          aria-label={resultsAriaLabel.value}
          aria-live="polite"
          aria-busy={isLoading}
          className="flex min-w-0 flex-1 flex-col gap-8"
        >
          {isLoading ? (
            <div
              className="flex justify-center py-12"
              role="status"
              aria-label={loadingAriaLabel.value}
            >
              <Loader />
            </div>
          ) : reviewers.length === 0 ? (
            <EmptyState glyph="searchOff" title={noReviewersFound} />
          ) : (
            <ul
              aria-label={String(
                reviewersFound(reviewers.length)({ count: reviewers.length })
              )}
              className="grid list-none grid-cols-1 gap-5 p-0 sm:grid-cols-2 xl:grid-cols-3"
            >
              {reviewers.map((reviewer) => (
                <li key={reviewer.id}>
                  <Link
                    to={Marketplace_Reviewer_Path}
                    params={{ reviewerId: reviewer.id }}
                    label={String(
                      viewProfileLabel({
                        name: reviewer.name ?? '',
                        rating: reviewer.averageRating,
                        price: formatPrice(reviewer.pricePerHour),
                      })
                    )}
                    color="text"
                    variant="invisible-link"
                    className="block h-full transition-opacity hover:opacity-85 motion-reduce:transition-none"
                  >
                    <ReviewerProfileCard profile={reviewer} />
                  </Link>
                </li>
              ))}
            </ul>
          )}

          <ListPagination
            page={page}
            pageSize={PAGE_SIZE}
            totalItems={data?.total_items ?? 0}
            totalPages={data?.total_pages ?? 1}
            onPageChange={setPage}
            className="mt-auto"
          />
        </section>
      </div>
    </div>
  );
};
