import type { FC } from 'react';
import { useIntlayer } from 'react-intlayer';
import { useDate } from 'react-intlayer/format';
import { ReviewStars } from '#components/Reviewer/ReviewerRating';
import { useGetReviewerReviews } from '#hooks/useReviewerAPI';

type ReviewerReviewsProps = {
  reviewerId: string;
  /** Number of reviews listed, the latest first. */
  limit?: number;
};

/** Latest reviews of a reviewer. Nothing is rendered without a review. */
export const ReviewerReviews: FC<ReviewerReviewsProps> = ({
  reviewerId,
  limit = 5,
}) => {
  const { recentReviews } = useIntlayer('reviewer-profile-card');
  const formatDate = useDate();
  const { data } = useGetReviewerReviews(reviewerId, {
    page: 1,
    pageSize: limit,
  });
  const reviews = data?.data ?? [];

  if (reviews.length === 0) return null;

  return (
    <section className="flex flex-col gap-2">
      <h2 className="text-xl font-medium text-text">{recentReviews}</h2>
      <ul className="flex list-none flex-col divide-y divide-text/10 p-0">
        {reviews.map((review) => (
          <li key={review.id} className="flex flex-col gap-2 py-4">
            <div className="flex items-center justify-between gap-4">
              <ReviewStars rating={review.rating} />
              <time
                dateTime={review.createdAt}
                className="text-xs text-muted-foreground"
              >
                {formatDate(review.createdAt, { dateStyle: 'medium' })}
              </time>
            </div>
            {review.comment && (
              <p dir="auto" className="text-sm leading-relaxed text-text">
                {review.comment}
              </p>
            )}
          </li>
        ))}
      </ul>
    </section>
  );
};
