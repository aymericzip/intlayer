import type { ReviewerProfileAPI } from '@intlayer/backend-contract/reviewer';
import {
  useGetAdminReviewers,
  useValidateReviewerProfile,
} from '@intlayer/design-system/api';
import { Badge, type BadgeColor } from '@intlayer/design-system/badge';
import { Button } from '@intlayer/design-system/button';
import { Loader } from '@intlayer/design-system/loader';
import {
  NumberItemsSelector,
  Pagination,
  ShowingResultsNumberItems,
} from '@intlayer/design-system/pagination';
import { getAppAdminReviewerRoute } from '@intlayer/design-system/routes';
import { Select } from '@intlayer/design-system/select';
import { CheckCircle, Globe, UserCheck } from 'lucide-react';
import type { FC } from 'react';
import { useIntlayer } from 'react-intlayer';
import { useCurrency } from 'react-intlayer/format';
import { EmptyState } from '#components/EmptyState/EmptyState';
import { Link } from '#components/Link/Link';
import { useSearchParamState } from '#hooks/useSearchParamState';

/** Badge color of each reviewer status. */
export const REVIEWER_STATUS_COLOR: Record<
  ReviewerProfileAPI['status'],
  BadgeColor
> = {
  pending: 'neutral',
  active: 'success',
  suspended: 'error',
};

type StatusFilter = 'all' | ReviewerProfileAPI['status'];

const STATUS_FILTERS: StatusFilter[] = [
  'all',
  'pending',
  'active',
  'suspended',
];

export const AdminReviewersPage: FC = () => {
  const {
    statusFilterLabel,
    statuses,
    noReviewers,
    perHour,
    viewProfile,
    validate,
    validateProfile,
  } = useIntlayer('admin-reviewers');
  const formatCurrency = useCurrency();
  const { params, setParam, setParams } = useSearchParamState({
    page: { type: 'number', fallbackValue: 1 },
    pageSize: { type: 'number', fallbackValue: 10 },
    status: { type: 'string', fallbackValue: 'pending' },
  });
  const statusFilter = params.status as StatusFilter;

  const { data, isFetching } = useGetAdminReviewers({
    page: params.page,
    pageSize: params.pageSize,
    status: statusFilter === 'all' ? undefined : statusFilter,
  });

  const { mutate: validateReviewer, isPending: isValidating } =
    useValidateReviewerProfile();

  const reviewers = (data?.data ?? []) as ReviewerProfileAPI[];
  const totalItems = data?.total_items ?? 0;
  const totalPages = data?.total_pages ?? 1;

  return (
    <div className="flex size-full flex-1 flex-col items-center p-4">
      <div className="flex size-full flex-1 flex-col gap-4">
        <Select
          value={statusFilter}
          onValueChange={(status) => setParams({ status, page: 1 })}
        >
          <Select.Trigger className="w-48" aria-label={statusFilterLabel.value}>
            <Select.Value placeholder={statuses.all.value} />
          </Select.Trigger>
          <Select.Content>
            {STATUS_FILTERS.map((status) => (
              <Select.Item key={status} value={status}>
                {statuses[status]}
              </Select.Item>
            ))}
          </Select.Content>
        </Select>

        {isFetching && reviewers.length === 0 ? (
          <div className="flex flex-1 items-center justify-center py-16">
            <Loader />
          </div>
        ) : reviewers.length === 0 ? (
          <EmptyState Icon={UserCheck} title={noReviewers} />
        ) : (
          <ul className="flex flex-col gap-3">
            {reviewers.map((reviewer) => (
              <li
                key={reviewer.id}
                className="flex items-start justify-between gap-4 rounded-2xl border border-neutral/20 p-4"
              >
                <div className="flex flex-col gap-1">
                  <div className="flex items-center gap-2">
                    <Badge
                      variant="outline"
                      color={REVIEWER_STATUS_COLOR[reviewer.status]}
                    >
                      {statuses[reviewer.status]}
                    </Badge>
                    <span className="text-sm font-medium">
                      {formatCurrency(reviewer.pricePerHour / 100, {
                        currency: 'USD',
                        maximumFractionDigits: 0,
                      })}{' '}
                      {perHour}
                    </span>
                  </div>
                  {reviewer.bio && (
                    <p className="line-clamp-2 text-xs text-neutral">
                      {reviewer.bio}
                    </p>
                  )}
                  {reviewer.languagePairs.length > 0 && (
                    <div className="flex flex-wrap gap-1 pt-1" dir="ltr">
                      {reviewer.languagePairs.map((languagePair) => (
                        <span
                          key={`${languagePair.from}-${languagePair.to}`}
                          className="flex items-center gap-1 rounded-full border border-neutral/20 px-2 py-0.5 text-xs"
                        >
                          <Globe size={9} aria-hidden />
                          {languagePair.from.toUpperCase()} →{' '}
                          {languagePair.to.toUpperCase()}
                        </span>
                      ))}
                    </div>
                  )}
                </div>

                <div className="flex shrink-0 items-center gap-2">
                  <Link
                    to={getAppAdminReviewerRoute(reviewer.id)}
                    color="text"
                    variant="hoverable"
                    size="sm"
                    label={viewProfile.value}
                  >
                    {viewProfile}
                  </Link>
                  {reviewer.status === 'pending' && (
                    <Button
                      type="button"
                      color="text"
                      size="sm"
                      Icon={CheckCircle}
                      label={validateProfile.value}
                      isLoading={isValidating}
                      onClick={() => validateReviewer(reviewer.id)}
                    >
                      {validate}
                    </Button>
                  )}
                </div>
              </li>
            ))}
          </ul>
        )}

        <div className="mt-auto flex w-full flex-row items-end justify-between gap-4 pt-8">
          <div className="flex flex-col gap-4">
            <ShowingResultsNumberItems
              currentPage={params.page}
              pageSize={params.pageSize}
              totalItems={totalItems}
            />
            <NumberItemsSelector
              value={params.pageSize.toString()}
              onValueChange={(value) =>
                setParams({ pageSize: parseInt(value, 10), page: 1 })
              }
            />
          </div>
          <Pagination
            currentPage={params.page}
            totalPages={totalPages}
            onPageChange={(page) => setParam('page', page)}
          />
        </div>
      </div>
    </div>
  );
};
