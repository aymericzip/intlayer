import { Star } from '@intlayer/design-system/icons';
import { cn } from '@intlayer/design-system/utils';
import type { FC } from 'react';
import { useIntlayer } from 'react-intlayer';
import { useNumber } from 'react-intlayer/format';

const STARS = [1, 2, 3, 4, 5];

/** Average rating of a reviewer: one star, the note and the number of reviews. */
export const ReviewerRating: FC<{
  rating: number;
  reviewCount: number;
  className?: string;
}> = ({ rating, reviewCount, className }) => {
  const { ratingStars } = useIntlayer('reviewer-card');
  const formatNumber = useNumber();
  const formattedRating = formatNumber(rating, {
    minimumFractionDigits: 1,
    maximumFractionDigits: 1,
  });

  return (
    <span className={cn('inline-flex items-center gap-1.5', className)}>
      <Star aria-hidden className="size-3.5 fill-text text-text" />
      <span className="sr-only">
        {ratingStars({ rating: formattedRating })}
      </span>
      <span aria-hidden className="font-medium text-text">
        {formattedRating}
      </span>
      <span aria-hidden className="text-muted-foreground">
        ({formatNumber(reviewCount)})
      </span>
    </span>
  );
};

/** Note given by one review, as a row of five stars. */
export const ReviewStars: FC<{ rating: number }> = ({ rating }) => {
  const { ratingStars } = useIntlayer('reviewer-card');

  return (
    <span className="flex items-center gap-0.5">
      <span className="sr-only">{ratingStars({ rating })}</span>
      {STARS.map((star) => (
        <Star
          key={star}
          aria-hidden
          className={cn(
            'size-3.5',
            star <= rating ? 'fill-text text-text' : 'text-text/20'
          )}
        />
      ))}
    </span>
  );
};
