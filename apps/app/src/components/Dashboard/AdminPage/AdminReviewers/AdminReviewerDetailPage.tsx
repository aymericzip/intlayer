import type {
  ReviewerProfileAPI,
  ReviewerReviewAPI,
} from '@intlayer/backend-contract/reviewer';
import {
  useGetReviewerById,
  useGetReviewerReviews,
  useValidateReviewerProfile,
} from '@intlayer/design-system/api';
import { Badge } from '@intlayer/design-system/badge';
import { Button } from '@intlayer/design-system/button';
import { Loader } from '@intlayer/design-system/loader';
import { CheckCircle, Clock, Globe, Star, UserCheck } from 'lucide-react';
import type { FC, ReactNode } from 'react';
import { useIntlayer } from 'react-intlayer';
import { useCurrency, useNumber } from 'react-intlayer/format';
import { EmptyState } from '#components/EmptyState/EmptyState';
import { REVIEWER_STATUS_COLOR } from './AdminReviewersPage';

const RATING_STARS = [1, 2, 3, 4, 5];

/** Titled block of the reviewer profile. */
const Section: FC<{ title: ReactNode; children: ReactNode }> = ({
  title,
  children,
}) => (
  <div className="flex flex-col gap-2">
    <p className="text-xs font-medium tracking-wide text-neutral/60 uppercase">
      {title}
    </p>
    {children}
  </div>
);

type AdminReviewerDetailPageProps = {
  reviewerId: string;
};

export const AdminReviewerDetailPage: FC<AdminReviewerDetailPageProps> = ({
  reviewerId,
}) => {
  const {
    statuses,
    reviewerNotFound,
    perHour,
    validateProfile,
    missions,
    reviews: reviewsLabel,
    bio,
    languagePairs,
    recentReviews,
    coverPictureAlt,
    profilePictureAlt,
  } = useIntlayer('admin-reviewers');
  const formatCurrency = useCurrency();
  const formatNumber = useNumber();
  const { data: profileData, isLoading } = useGetReviewerById(reviewerId);
  const { data: reviewsData } = useGetReviewerReviews(reviewerId, {
    page: 1,
    pageSize: 10,
  });
  const { mutate: validateReviewer, isPending: isValidating } =
    useValidateReviewerProfile();

  const profile = profileData?.data as ReviewerProfileAPI | undefined;
  const reviews = (reviewsData?.data ?? []) as ReviewerReviewAPI[];

  if (isLoading) {
    return (
      <div className="flex flex-1 items-center justify-center p-8">
        <Loader />
      </div>
    );
  }

  if (!profile) {
    return (
      <EmptyState
        Icon={UserCheck}
        title={reviewerNotFound}
        className="flex-1"
      />
    );
  }

  return (
    <div className="m-auto flex w-full max-w-3xl flex-col gap-6 p-8">
      <div className="flex items-start justify-between gap-4">
        <div className="flex flex-col gap-2">
          <div className="flex items-center gap-2">
            <Badge
              variant="outline"
              color={REVIEWER_STATUS_COLOR[profile.status]}
            >
              {statuses[profile.status]}
            </Badge>
            <span className="text-2xl font-bold">
              {formatCurrency(profile.pricePerHour / 100, {
                currency: 'USD',
                maximumFractionDigits: 0,
              })}{' '}
              <span className="text-base font-normal text-neutral">
                {perHour}
              </span>
            </span>
          </div>
          <div className="flex items-center gap-1 text-sm text-neutral">
            <Clock size={13} aria-hidden />
            <span>
              {formatNumber(profile.totalMissions)} {missions} ·{' '}
              {formatNumber(profile.averageRating, {
                maximumFractionDigits: 1,
                minimumFractionDigits: 1,
              })}{' '}
              ★ · {formatNumber(profile.reviewCount)} {reviewsLabel}
            </span>
          </div>
        </div>

        {profile.status === 'pending' && (
          <Button
            type="button"
            color="text"
            Icon={CheckCircle}
            label={validateProfile.value}
            isLoading={isValidating}
            onClick={() => validateReviewer(profile.id)}
          >
            {validateProfile}
          </Button>
        )}
      </div>

      {(profile.mainPicture || profile.coverPicture) && (
        <div className="flex flex-col gap-2 overflow-hidden rounded-2xl border border-neutral/20">
          {profile.coverPicture && (
            <img
              src={profile.coverPicture}
              alt={coverPictureAlt.value}
              className="h-32 w-full object-cover"
            />
          )}
          {profile.mainPicture && (
            <div className="p-4">
              <img
                src={profile.mainPicture}
                alt={profilePictureAlt.value}
                className="size-20 rounded-2xl object-cover"
              />
            </div>
          )}
        </div>
      )}

      {profile.bio && (
        <Section title={bio}>
          <p className="text-sm leading-relaxed">{profile.bio}</p>
        </Section>
      )}

      {profile.languagePairs.length > 0 && (
        <Section title={languagePairs}>
          <div className="flex flex-wrap gap-1.5" dir="ltr">
            {profile.languagePairs.map((languagePair) => (
              <span
                key={`${languagePair.from}-${languagePair.to}`}
                className="flex items-center gap-1 rounded-full border border-neutral/20 px-2 py-0.5 text-xs"
              >
                <Globe size={10} aria-hidden />
                {languagePair.from.toUpperCase()} →{' '}
                {languagePair.to.toUpperCase()}
              </span>
            ))}
          </div>
        </Section>
      )}

      {reviews.length > 0 && (
        <Section title={recentReviews}>
          {reviews.map((review) => (
            <div
              key={review.id}
              className="flex flex-col gap-1 border-t border-neutral/10 pt-3"
            >
              <div className="flex items-center gap-0.5" aria-hidden>
                {RATING_STARS.map((star) => (
                  <Star
                    key={star}
                    size={12}
                    className={
                      star <= review.rating
                        ? 'fill-yellow-400 text-yellow-400'
                        : 'text-neutral/30'
                    }
                  />
                ))}
              </div>
              {review.comment && (
                <p className="text-xs leading-relaxed text-neutral">
                  {review.comment}
                </p>
              )}
            </div>
          ))}
        </Section>
      )}
    </div>
  );
};
