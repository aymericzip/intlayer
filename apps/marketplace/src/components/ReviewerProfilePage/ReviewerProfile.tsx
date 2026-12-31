import { Container } from '@intlayer/design-system/container';
import { useTrackedClick } from '@intlayer/design-system/hooks';
import { ExternalLink } from '@intlayer/design-system/icons';
import { MarkdownRenderer } from '@intlayer/design-system/mark-down-render';
import { Modal } from '@intlayer/design-system/modal';
import { TechLogos } from '@intlayer/design-system/tech-logo';
import { type FC, useState } from 'react';
import { useIntlayer } from 'react-intlayer';
import type { ReviewerProfileAPI } from '#/types/reviewer';
import { ReviewerAvatar } from '#components/Reviewer/ReviewerAvatar';
import { ReviewerRating } from '#components/Reviewer/ReviewerRating';
import {
  CategoryTags,
  LanguagePairTags,
} from '#components/Reviewer/ReviewerTags';

const SOCIAL_LINK_CLASS_NAME =
  'flex items-center gap-1.5 rounded-sm text-sm text-muted-foreground transition-colors hover:text-text focus-visible:ring-2 focus-visible:ring-text/60';

type ReviewerProfileProps = {
  reviewer: ReviewerProfileAPI;
};

/** Public profile of a reviewer: pictures, name, rating, skills and bio. */
export const ReviewerProfile: FC<ReviewerProfileProps> = ({ reviewer }) => {
  const content = useIntlayer('reviewer-profile-card');
  const { missionsCompleted } = useIntlayer('reviewer-card');
  const [isPictureOpen, setIsPictureOpen] = useState(false);
  const { github, linkedin, portfolio } = reviewer.socialLinks ?? {};
  const handleSocialClick = useTrackedClick<HTMLAnchorElement>(
    'reviewer_link_click'
  );

  return (
    <article className="flex flex-col gap-8">
      {reviewer.coverPicture && (
        <Container
          roundedSize="3xl"
          border
          borderColor="neutral"
          className="aspect-16/5 w-full overflow-hidden"
        >
          <img
            src={reviewer.coverPicture}
            alt=""
            className="size-full object-cover"
          />
        </Container>
      )}

      <header className="flex items-center gap-5">
        <ReviewerAvatar reviewer={reviewer} className="size-20 text-3xl" />
        <div className="flex min-w-0 flex-col gap-2">
          <h1 className="text-4xl leading-[1.05] font-medium wrap-break-word text-foreground md:text-5xl">
            {reviewer.name ?? content.reviewer}
          </h1>
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-muted-foreground">
            <ReviewerRating
              rating={reviewer.averageRating}
              reviewCount={reviewer.reviewCount}
            />
            <span>
              {missionsCompleted(reviewer.totalMissions)({
                count: reviewer.totalMissions,
              })}
            </span>
          </div>
        </div>
      </header>

      <div className="flex flex-col gap-2">
        <CategoryTags categories={reviewer.categories} />
        <LanguagePairTags languagePairs={reviewer.languagePairs} />
      </div>

      {reviewer.bio && (
        <div className="max-w-2xl text-base leading-relaxed text-text">
          <MarkdownRenderer tagfilter>{reviewer.bio}</MarkdownRenderer>
        </div>
      )}

      {(github || linkedin || portfolio) && (
        <div className="flex flex-wrap items-center gap-4">
          {github && (
            <a
              href={github}
              target="_blank"
              rel="nofollow noopener noreferrer"
              aria-label={content.githubAriaLabel.value}
              className={SOCIAL_LINK_CLASS_NAME}
              onClick={handleSocialClick}
            >
              <TechLogos.GITHUB className="size-5" />
            </a>
          )}
          {linkedin && (
            <a
              href={linkedin}
              target="_blank"
              rel="nofollow noopener noreferrer"
              aria-label={content.linkedinAriaLabel.value}
              className={SOCIAL_LINK_CLASS_NAME}
              onClick={handleSocialClick}
            >
              <TechLogos.LINKEDIN className="size-5" />
            </a>
          )}
          {portfolio && (
            <a
              href={portfolio}
              target="_blank"
              rel="nofollow noopener noreferrer"
              className={SOCIAL_LINK_CLASS_NAME}
              onClick={handleSocialClick}
            >
              <ExternalLink aria-hidden className="size-4" />
              {content.portfolioAriaLabel}
            </a>
          )}
        </div>
      )}

      {reviewer.mainPicture && (
        <>
          <Container
            roundedSize="3xl"
            border
            borderColor="neutral"
            className="aspect-video w-full max-w-md overflow-hidden"
          >
            <button
              type="button"
              aria-label={content.service.value}
              onClick={() => setIsPictureOpen(true)}
              className="size-full cursor-zoom-in outline-none focus-visible:ring-2 focus-visible:ring-text/60 focus-visible:ring-inset"
            >
              <img
                src={reviewer.mainPicture}
                alt=""
                className="size-full object-cover"
              />
            </button>
          </Container>
          <Modal
            isOpen={isPictureOpen}
            onClose={() => setIsPictureOpen(false)}
            size="unset"
            hasCloseButton
            isScrollable={false}
            padding="sm"
            aria-label={content.service.value}
          >
            <img
              src={reviewer.mainPicture}
              alt={content.service.value}
              className="w-full rounded-2xl object-contain"
            />
          </Modal>
        </>
      )}
    </article>
  );
};
