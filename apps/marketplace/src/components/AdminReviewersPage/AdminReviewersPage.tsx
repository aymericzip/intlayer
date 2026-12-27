import { Button } from '@intlayer/design-system/button';
import { Container } from '@intlayer/design-system/container';
import { CircleCheck as CheckCircle } from '@intlayer/design-system/icons';
import { Loader } from '@intlayer/design-system/loader';
import { MarkdownRenderer } from '@intlayer/design-system/mark-down-render';
import { Marketplace_Admin_Reviewer_Path } from '@intlayer/design-system/routes';
import { ChoiceTabs } from '@intlayer/design-system/tab-selector';
import { Tag } from '@intlayer/design-system/tag';
import type { FC } from 'react';
import { useIntlayer } from 'react-intlayer';
import type { ReviewerProfileAPI } from '#/types/reviewer';
import { EmptyState } from '#components/EmptyState/EmptyState';
import { Link } from '#components/Link/Link';
import { ListPagination } from '#components/ListPagination/ListPagination';
import { HourlyPrice } from '#components/Reviewer/HourlyPrice';
import { ReviewerAvatar } from '#components/Reviewer/ReviewerAvatar';
import { LanguagePairTags } from '#components/Reviewer/ReviewerTags';
import {
  useGetAdminReviewers,
  useValidateReviewerProfile,
} from '#hooks/useReviewerAPI';
import { useSearchParamState } from '#hooks/useSearchParamState';

/** Tag color of each reviewer status. */
export const REVIEWER_STATUS_COLOR: Record<
  ReviewerProfileAPI['status'],
  'neutral' | 'success' | 'error'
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
    pageTitle,
    statuses,
    noReviewers,
    viewProfile,
    validate,
    validateProfile,
  } = useIntlayer('admin-reviewers');
  const { reviewer: reviewerLabel } = useIntlayer('reviewer-profile-card');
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

  return (
    <div className="mx-auto flex w-full max-w-5xl flex-1 flex-col gap-8 px-4 py-12 md:px-8">
      <h1 className="text-4xl leading-[1.05] font-medium text-balance md:text-5xl">
        {pageTitle}
      </h1>
      <ChoiceTabs<StatusFilter>
        label={pageTitle.value}
        choices={STATUS_FILTERS.map((value) => ({
          value,
          label: statuses[value],
        }))}
        selected={statusFilter}
        onSelect={(status) => setParams({ status, page: 1 })}
      />

      {isFetching && reviewers.length === 0 ? (
        <div className="flex flex-1 items-center justify-center py-16">
          <Loader />
        </div>
      ) : reviewers.length === 0 ? (
        <EmptyState glyph="userCheck" title={noReviewers} />
      ) : (
        <Container
          roundedSize="3xl"
          border
          borderColor="neutral"
          className="overflow-hidden bg-background"
        >
          <ul className="flex list-none flex-col divide-y divide-text/10 p-0">
            {reviewers.map((reviewer) => (
              <li
                key={reviewer.id}
                className="flex flex-wrap items-center gap-x-6 gap-y-3 px-6 py-4"
              >
                <ReviewerAvatar reviewer={reviewer} />
                <div className="flex min-w-60 flex-1 flex-col gap-1.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="text-base font-medium">
                      {reviewer.name ?? reviewerLabel}
                    </p>
                    <Tag
                      color={REVIEWER_STATUS_COLOR[reviewer.status]}
                      size="xs"
                    >
                      {statuses[reviewer.status]}
                    </Tag>
                    <HourlyPrice
                      pricePerHour={reviewer.pricePerHour}
                      className="text-sm"
                    />
                  </div>
                  {reviewer.bio && (
                    <div className="line-clamp-2 text-sm text-muted-foreground">
                      <MarkdownRenderer tagfilter>
                        {reviewer.bio}
                      </MarkdownRenderer>
                    </div>
                  )}
                  <LanguagePairTags languagePairs={reviewer.languagePairs} />
                </div>

                <div className="flex shrink-0 items-center gap-2">
                  <Link
                    to={Marketplace_Admin_Reviewer_Path}
                    params={{ reviewerId: reviewer.id }}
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
                      roundedSize="full"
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
        </Container>
      )}

      <ListPagination
        page={params.page}
        pageSize={params.pageSize}
        totalItems={data?.total_items ?? 0}
        totalPages={data?.total_pages ?? 1}
        onPageChange={(page) => setParam('page', page)}
        onPageSizeChange={(pageSize) => setParams({ pageSize, page: 1 })}
        className="mt-auto"
      />
    </div>
  );
};
