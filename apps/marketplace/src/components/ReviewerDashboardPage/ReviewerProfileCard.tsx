import { Container } from '@intlayer/design-system/container';
import { MarkdownRenderer } from '@intlayer/design-system/mark-down-render';
import type { FC } from 'react';
import { useIntlayer } from 'react-intlayer';
import type { ReviewerProfileAPI } from '#/types/reviewer';
import { HourlyPrice } from '#components/Reviewer/HourlyPrice';
import { ReviewerAvatar } from '#components/Reviewer/ReviewerAvatar';
import { ReviewerRating } from '#components/Reviewer/ReviewerRating';
import {
  CategoryTags,
  LanguagePairTags,
} from '#components/Reviewer/ReviewerTags';

type ReviewerProfileCardProps = {
  profile: ReviewerProfileAPI;
};

/** Reviewer as listed on the marketplace. */
export const ReviewerProfileCard: FC<ReviewerProfileCardProps> = ({
  profile,
}) => {
  const { reviewer } = useIntlayer('reviewer-profile-card');
  const { missionsCompleted } = useIntlayer('reviewer-card');
  const picture = profile.mainPicture ?? profile.coverPicture;

  return (
    <Container
      roundedSize="3xl"
      border
      borderColor="neutral"
      className="h-full overflow-hidden bg-background"
    >
      <div className="aspect-16/9 w-full shrink-0 bg-text/5">
        {picture && (
          <img src={picture} alt="" className="size-full object-cover" />
        )}
      </div>

      <div className="flex flex-1 flex-col gap-4 p-5">
        <div className="flex items-center gap-3">
          <ReviewerAvatar reviewer={profile} />
          <div className="flex min-w-0 flex-1 flex-col">
            <p className="truncate text-lg font-medium text-text">
              {profile.name ?? reviewer}
            </p>
            <HourlyPrice
              pricePerHour={profile.pricePerHour}
              className="text-sm"
            />
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-muted-foreground">
          <ReviewerRating
            rating={profile.averageRating}
            reviewCount={profile.reviewCount}
          />
          <span>
            {missionsCompleted(profile.totalMissions)({
              count: profile.totalMissions,
            })}
          </span>
        </div>

        {profile.bio && (
          <div className="line-clamp-3 text-sm leading-relaxed text-muted-foreground">
            <MarkdownRenderer tagfilter>{profile.bio}</MarkdownRenderer>
          </div>
        )}

        <div className="mt-auto flex flex-col gap-2">
          <CategoryTags categories={profile.categories} />
          <LanguagePairTags languagePairs={profile.languagePairs} />
        </div>
      </div>
    </Container>
  );
};
