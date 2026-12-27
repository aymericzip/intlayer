import { Button } from '@intlayer/design-system/button';
import {
  ArrowLeft,
  CircleCheck as CheckCircle,
} from '@intlayer/design-system/icons';
import { Loader } from '@intlayer/design-system/loader';
import { Marketplace_Admin_Reviewers_Path } from '@intlayer/design-system/routes';
import { Tag } from '@intlayer/design-system/tag';
import type { FC } from 'react';
import { useIntlayer } from 'react-intlayer';
import { EmptyState } from '#components/EmptyState/EmptyState';
import { Link } from '#components/Link/Link';
import { HourlyPrice } from '#components/Reviewer/HourlyPrice';
import { ReviewerProfile } from '#components/ReviewerProfilePage/ReviewerProfile';
import { ReviewerReviews } from '#components/ReviewerProfilePage/ReviewerReviews';
import {
  useGetReviewerById,
  useValidateReviewerProfile,
} from '#hooks/useReviewerAPI';
import { REVIEWER_STATUS_COLOR } from './AdminReviewersPage';

type AdminReviewerDetailPageProps = {
  reviewerId: string;
};

/** Profile of a reviewer as clients see it, with its validation. */
export const AdminReviewerDetailPage: FC<AdminReviewerDetailPageProps> = ({
  reviewerId,
}) => {
  const { pageTitle, statuses, reviewerNotFound, validateProfile } =
    useIntlayer('admin-reviewers');
  const { data, isLoading } = useGetReviewerById(reviewerId);
  const { mutate: validateReviewer, isPending: isValidating } =
    useValidateReviewerProfile();

  const profile = data?.data;

  if (isLoading) {
    return (
      <div className="flex flex-1 items-center justify-center p-8">
        <Loader />
      </div>
    );
  }

  if (!profile) {
    return <EmptyState glyph="userOff" title={reviewerNotFound} />;
  }

  return (
    <div className="mx-auto flex w-full max-w-4xl flex-col gap-10 px-4 py-12 md:px-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <Link
          to={Marketplace_Admin_Reviewers_Path}
          color="text"
          variant="hoverable"
          label={pageTitle.value}
          className="flex w-fit items-center gap-2 text-sm text-muted-foreground"
        >
          <ArrowLeft aria-hidden className="size-4 rtl:-scale-x-100" />
          {pageTitle}
        </Link>
        <div className="flex flex-wrap items-center gap-4">
          <Tag color={REVIEWER_STATUS_COLOR[profile.status]} size="xs">
            {statuses[profile.status]}
          </Tag>
          <HourlyPrice
            pricePerHour={profile.pricePerHour}
            className="text-base"
          />
          {profile.status === 'pending' && (
            <Button
              type="button"
              color="text"
              roundedSize="full"
              Icon={CheckCircle}
              label={validateProfile.value}
              isLoading={isValidating}
              onClick={() => validateReviewer(profile.id)}
            >
              {validateProfile}
            </Button>
          )}
        </div>
      </div>

      <ReviewerProfile reviewer={profile} />
      <ReviewerReviews reviewerId={reviewerId} limit={10} />
    </div>
  );
};
