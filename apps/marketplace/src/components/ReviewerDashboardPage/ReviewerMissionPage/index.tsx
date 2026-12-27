import { AnimatedNumber } from '@intlayer/design-system/animated-number';
import { useAuth } from '@intlayer/design-system/api';
import { Button } from '@intlayer/design-system/button';
import { Container } from '@intlayer/design-system/container';
import { ArrowLeft, Star } from '@intlayer/design-system/icons';
import { Loader } from '@intlayer/design-system/loader';
import { Marketplace_Dashboard_Path } from '@intlayer/design-system/routes';
import { AutoSizedTextArea } from '@intlayer/design-system/text-area';
import { cn } from '@intlayer/design-system/utils';
import { type FC, type ReactNode, useState } from 'react';
import { useIntlayer } from 'react-intlayer';
import type { MissionStatus } from '#/types/reviewer';
import { EmptyState } from '#components/EmptyState/EmptyState';
import { Link } from '#components/Link/Link';
import { formatLanguagePair } from '#components/Reviewer/ReviewerTags';
import { useFormatPrice } from '#hooks/useFormatPrice';
import { useMissionStatusLabels } from '#hooks/useMissionStatusLabels';
import {
  useGetMissionById,
  useGetMyReviewerProfile,
  useSubmitReview,
  useUpdateMissionStatus,
} from '#hooks/useReviewerAPI';
import { ReviewerChat } from './ReviewerChat';

const HOURS_FORMAT = { maximumFractionDigits: 1 } as const;

type ReviewerMissionPageProps = {
  missionId: string;
};

const STEPS: MissionStatus[] = [
  'pending',
  'accepted',
  'in_progress',
  'reviewer_review',
  'client_review',
  'completed',
];

const STARS = [1, 2, 3, 4, 5];

/** Line of the mission summary: its name, then its value. */
const DetailRow: FC<{ label: ReactNode; children: ReactNode }> = ({
  label,
  children,
}) => (
  <div className="flex items-baseline justify-between gap-4 py-3">
    <dt className="text-muted-foreground">{label}</dt>
    <dd className="font-medium">{children}</dd>
  </div>
);

export const ReviewerMissionPage: FC<ReviewerMissionPageProps> = ({
  missionId,
}) => {
  const content = useIntlayer('reviewer-mission-page');
  const { title: dashboardTitle } = useIntlayer('reviewer-dashboard-page');
  const statusLabels = useMissionStatusLabels();
  const formatPrice = useFormatPrice();
  const { data, isLoading } = useGetMissionById(missionId);
  const { data: profileData } = useGetMyReviewerProfile();
  const { mutate: updateStatus, isPending: updatingStatus } =
    useUpdateMissionStatus();
  const { mutate: submitReview, isPending: submittingReview } =
    useSubmitReview();
  const { session } = useAuth();

  const [rating, setRating] = useState(5);
  const [reviewComment, setReviewComment] = useState('');
  const [reviewSent, setReviewSent] = useState(false);

  const mission = data?.data ?? null;
  const profile = profileData?.data ?? null;
  const currentUserId = session?.user?.id ?? '';
  const isReviewer =
    profile && mission && String(mission.reviewerId) === profile.id;
  const isClient = mission && String(mission.clientUserId) === currentUserId;

  if (isLoading) {
    return (
      <div className="flex flex-1 items-center justify-center py-24">
        <Loader />
      </div>
    );
  }

  if (!mission) {
    return <EmptyState glyph="searchOff" title={content.missionNotFound} />;
  }

  const currentStepIndex = STEPS.indexOf(mission.status);

  return (
    <div className="mx-auto flex w-full max-w-7xl flex-1 flex-col gap-8 px-4 py-12 md:px-8 lg:flex-row lg:gap-12">
      <aside
        aria-label={content.missionDetailsAriaLabel.value}
        className="flex w-full flex-col gap-6 lg:w-88 lg:shrink-0"
      >
        <Link
          to={Marketplace_Dashboard_Path}
          color="text"
          variant="hoverable"
          label={dashboardTitle.value}
          className="flex w-fit items-center gap-2 text-sm text-muted-foreground"
        >
          <ArrowLeft aria-hidden className="size-4 rtl:-scale-x-100" />
          {dashboardTitle}
        </Link>

        <div className="flex flex-col gap-3">
          <h1 className="text-4xl leading-[1.05] font-medium text-balance">
            {content.missionTitle}
          </h1>
          <p className="text-xs text-muted-foreground">
            <span className="sr-only">{content.missionIdLabel} </span>
            <bdi dir="ltr" className="font-mono">
              {mission.id}
            </bdi>
          </p>
        </div>

        <Container
          border
          borderColor="neutral"
          roundedSize="3xl"
          className="bg-background p-6"
        >
          {mission.status === 'canceled' ? (
            <p className="text-sm font-medium">{statusLabels.canceled}</p>
          ) : (
            <ol
              aria-label={content.statusProgressAriaLabel.value}
              className="flex list-none flex-col gap-3 p-0"
            >
              {STEPS.map((step, stepIndex) => {
                const isCompleted = stepIndex < currentStepIndex;
                const isCurrent = stepIndex === currentStepIndex;

                return (
                  <li
                    key={step}
                    className={cn(
                      'flex items-center gap-3 text-sm',
                      isCurrent
                        ? 'font-medium text-text'
                        : 'text-muted-foreground'
                    )}
                    aria-current={isCurrent ? 'step' : undefined}
                  >
                    <span
                      aria-hidden
                      className={cn(
                        'size-2 rounded-[2px]',
                        isCompleted || isCurrent ? 'bg-text' : 'bg-text/20'
                      )}
                    />
                    <span>
                      {statusLabels[step]}
                      {isCompleted && (
                        <span className="sr-only">
                          {' '}
                          {content.stepCompleted}
                        </span>
                      )}
                      {isCurrent && (
                        <span className="sr-only"> {content.stepCurrent}</span>
                      )}
                    </span>
                  </li>
                );
              })}
            </ol>
          )}
        </Container>

        <Container
          border
          borderColor="neutral"
          roundedSize="3xl"
          className="bg-background px-6 py-2"
          aria-label={content.missionSummaryAriaLabel.value}
        >
          <dl className="flex flex-col divide-y divide-text/10 text-sm">
            {mission.sourceLocale && (
              <DetailRow label={content.languagesDtLabel}>
                <bdi dir="ltr">
                  {formatLanguagePair(
                    mission.sourceLocale,
                    ...mission.targetLocales
                  )}
                </bdi>
              </DetailRow>
            )}
            <DetailRow label={content.wordCountDtLabel}>
              <AnimatedNumber value={mission.wordCount} />
            </DetailRow>
            <DetailRow label={content.estimatedHoursDtLabel}>
              <AnimatedNumber
                value={mission.estimatedHours}
                format={HOURS_FORMAT}
              />
            </DetailRow>
            <DetailRow label={content.totalPriceDtLabel}>
              {formatPrice(mission.totalPrice, mission.currency)}
            </DetailRow>
            {mission.notes && (
              <div className="flex flex-col gap-1 py-3">
                <dt className="text-muted-foreground">
                  {content.notesDtLabel}
                </dt>
                <dd dir="auto" className="leading-relaxed">
                  {mission.notes}
                </dd>
              </div>
            )}
          </dl>
        </Container>

        {isReviewer && mission.status === 'pending' && (
          <fieldset
            className="m-0 flex gap-2 border-none p-0"
            aria-label={content.reviewerActionsAriaLabel.value}
          >
            <Button
              type="button"
              color="text"
              isFullWidth
              roundedSize="full"
              isLoading={updatingStatus}
              label={content.accept.value}
              onClick={() =>
                updateStatus({ missionId, body: { status: 'accepted' } })
              }
            >
              {content.accept}
            </Button>
            <Button
              type="button"
              color="text"
              variant="outline"
              isFullWidth
              roundedSize="full"
              isLoading={updatingStatus}
              label={content.decline.value}
              onClick={() =>
                updateStatus({ missionId, body: { status: 'canceled' } })
              }
            >
              {content.decline}
            </Button>
          </fieldset>
        )}

        {isReviewer && mission.status === 'accepted' && (
          <Button
            type="button"
            color="text"
            isFullWidth
            roundedSize="full"
            isLoading={updatingStatus}
            label={content.startTranslation.value}
            onClick={() =>
              updateStatus({ missionId, body: { status: 'in_progress' } })
            }
          >
            {content.startTranslation}
          </Button>
        )}

        {isReviewer && mission.status === 'in_progress' && (
          <Button
            type="button"
            color="text"
            isFullWidth
            roundedSize="full"
            isLoading={updatingStatus}
            label={content.sendForClientReview.value}
            onClick={() =>
              updateStatus({ missionId, body: { status: 'reviewer_review' } })
            }
          >
            {content.sendForClientReview}
          </Button>
        )}

        {isClient && mission.status === 'client_review' && (
          <fieldset
            className="m-0 flex gap-2 border-none p-0"
            aria-label={content.clientActionsAriaLabel.value}
          >
            <Button
              type="button"
              color="text"
              isFullWidth
              roundedSize="full"
              isLoading={updatingStatus}
              label={content.approve.value}
              onClick={() =>
                updateStatus({ missionId, body: { status: 'completed' } })
              }
            >
              {content.approve}
            </Button>
            <Button
              type="button"
              color="text"
              variant="outline"
              isFullWidth
              roundedSize="full"
              isLoading={updatingStatus}
              label={content.requestChanges.value}
              onClick={() =>
                updateStatus({
                  missionId,
                  body: { status: 'reviewer_review' },
                })
              }
            >
              {content.requestChanges}
            </Button>
          </fieldset>
        )}

        {isClient && mission.status === 'completed' && !reviewSent && (
          <Container
            border
            borderColor="neutral"
            roundedSize="3xl"
            className="gap-4 bg-background p-6"
            aria-label={content.reviewSectionAriaLabel.value}
          >
            <h2 className="text-base font-medium">{content.leaveReview}</h2>
            <fieldset
              aria-label={`${content.starRatingGroupPrefix.value} ${rating} ${content.starRatingGroupSuffix.value}`}
              className="m-0 flex gap-1 border-none p-0"
            >
              {STARS.map((star) => (
                <button
                  key={star}
                  type="button"
                  onClick={() => setRating(star)}
                  aria-label={`${content.rateStarLabel.value} ${star} ${star === 1 ? content.rateStarSingular.value : content.rateStarPlural.value}`}
                  aria-pressed={star <= rating}
                  className={cn(
                    'cursor-pointer rounded-sm p-0.5 transition-colors outline-none hover:text-text focus-visible:ring-2 focus-visible:ring-text/60 motion-reduce:transition-none',
                    star <= rating ? 'text-text' : 'text-text/20'
                  )}
                >
                  <Star
                    aria-hidden
                    className={cn('size-5', star <= rating && 'fill-current')}
                  />
                </button>
              ))}
            </fieldset>
            <label htmlFor="review-comment" className="sr-only">
              {content.reviewCommentAriaLabel.value}
            </label>
            <AutoSizedTextArea
              id="review-comment"
              value={reviewComment}
              onChange={(event) => setReviewComment(event.target.value)}
              rows={2}
              placeholder={content.reviewPlaceholder.value}
            />
            <Button
              type="button"
              color="text"
              isFullWidth
              roundedSize="full"
              isLoading={submittingReview}
              label={content.submitReview.value}
              onClick={() =>
                submitReview(
                  { missionId, body: { rating, comment: reviewComment } },
                  { onSuccess: () => setReviewSent(true) }
                )
              }
            >
              {submittingReview ? content.submitting : content.submitReview}
            </Button>
          </Container>
        )}

        {reviewSent && (
          <p role="status" aria-live="polite" className="text-sm text-success">
            {content.reviewSubmitted}
          </p>
        )}
      </aside>

      <Container
        border
        borderColor="neutral"
        roundedSize="3xl"
        className="h-[70vh] min-h-96 min-w-0 flex-1 overflow-hidden bg-background lg:sticky lg:top-20"
        aria-label={content.chatAriaLabel.value}
      >
        <h2 className="border-b border-text/10 px-5 py-4 text-base font-medium">
          {content.chat}
        </h2>
        <ReviewerChat missionId={missionId} currentUserId={currentUserId} />
      </Container>
    </div>
  );
};
