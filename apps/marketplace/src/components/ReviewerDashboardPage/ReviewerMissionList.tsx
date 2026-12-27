import { Button } from '@intlayer/design-system/button';
import { Container } from '@intlayer/design-system/container';
import { MessageSquare } from '@intlayer/design-system/icons';
import { Marketplace_Dashboard_Mission_Path } from '@intlayer/design-system/routes';
import { Tag } from '@intlayer/design-system/tag';
import type { FC } from 'react';
import { useIntlayer } from 'react-intlayer';
import { useNumber } from 'react-intlayer/format';
import type { MissionStatus, TranslationMissionAPI } from '#/types/reviewer';
import { EmptyState } from '#components/EmptyState/EmptyState';
import { Link } from '#components/Link/Link';
import { formatLanguagePair } from '#components/Reviewer/ReviewerTags';
import { useFormatPrice } from '#hooks/useFormatPrice';
import { useMissionStatusLabels } from '#hooks/useMissionStatusLabels';
import { useUpdateMissionStatus } from '#hooks/useReviewerAPI';

type ReviewerMissionListProps = {
  missions: TranslationMissionAPI[];
  /** Whose perspective the list is rendered from. Reviewer-only action
   * buttons (accept, decline, start…) are hidden for clients. */
  perspective?: 'client' | 'reviewer';
};

/** Color of each status: only a finished mission stands out. */
const STATUS_TAG_COLOR: Record<MissionStatus, 'neutral' | 'success' | 'text'> =
  {
    pending: 'text',
    accepted: 'text',
    in_progress: 'text',
    reviewer_review: 'text',
    client_review: 'text',
    completed: 'success',
    canceled: 'neutral',
  };

export const ReviewerMissionList: FC<ReviewerMissionListProps> = ({
  missions,
  perspective = 'reviewer',
}) => {
  const content = useIntlayer('reviewer-mission-list');
  const { words, hoursEstimated } = useIntlayer('reviewer-mission-page');
  const statusLabels = useMissionStatusLabels();
  const formatPrice = useFormatPrice();
  const formatNumber = useNumber();

  const { mutate: updateStatus } = useUpdateMissionStatus();

  const isReviewer = perspective === 'reviewer';

  if (missions.length === 0) {
    return (
      <EmptyState glyph="folder" size="sm" title={content.noMissionsYet} />
    );
  }

  return (
    <Container
      roundedSize="3xl"
      border
      borderColor="neutral"
      className="w-full overflow-hidden bg-background"
    >
      <ul className="flex list-none flex-col divide-y divide-text/10 p-0">
        {missions.map((mission) => (
          <li
            key={mission.id}
            className="flex flex-wrap items-center gap-x-6 gap-y-3 px-6 py-4"
          >
            <div className="flex min-w-60 flex-1 flex-col gap-1.5">
              <div className="flex flex-wrap items-center gap-2">
                {mission.sourceLocale && (
                  <bdi dir="ltr" className="text-sm font-medium">
                    {formatLanguagePair(
                      mission.sourceLocale,
                      ...mission.targetLocales
                    )}
                  </bdi>
                )}
                <Tag color={STATUS_TAG_COLOR[mission.status]} size="xs">
                  {statusLabels[mission.status]}
                </Tag>
              </div>
              <p className="text-sm text-muted-foreground">
                {formatNumber(mission.wordCount)} {words} ·{' '}
                {formatNumber(mission.estimatedHours, {
                  maximumFractionDigits: 1,
                })}{' '}
                {hoursEstimated} ·{' '}
                <span className="font-medium text-text">
                  {formatPrice(mission.totalPrice, mission.currency)}
                </span>
              </p>
              {mission.notes && (
                <p
                  dir="auto"
                  className="line-clamp-1 text-sm text-muted-foreground"
                >
                  {mission.notes}
                </p>
              )}
            </div>

            <div className="flex items-center gap-2">
              {isReviewer && mission.status === 'pending' && (
                <>
                  <Button
                    type="button"
                    color="text"
                    size="sm"
                    roundedSize="full"
                    label={content.acceptMission.value}
                    onClick={() =>
                      updateStatus({
                        missionId: mission.id,
                        body: { status: 'accepted' },
                      })
                    }
                  >
                    {content.accept}
                  </Button>
                  <Button
                    type="button"
                    color="text"
                    variant="outline"
                    size="sm"
                    roundedSize="full"
                    label={content.declineMission.value}
                    onClick={() =>
                      updateStatus({
                        missionId: mission.id,
                        body: { status: 'canceled' },
                      })
                    }
                  >
                    {content.decline}
                  </Button>
                </>
              )}

              {isReviewer && mission.status === 'accepted' && (
                <Button
                  type="button"
                  color="text"
                  size="sm"
                  roundedSize="full"
                  label={content.startMission.value}
                  onClick={() =>
                    updateStatus({
                      missionId: mission.id,
                      body: { status: 'in_progress' },
                    })
                  }
                >
                  {content.start}
                </Button>
              )}

              {isReviewer && mission.status === 'reviewer_review' && (
                <Button
                  type="button"
                  color="text"
                  size="sm"
                  roundedSize="full"
                  label={content.markMissionAsDone.value}
                  onClick={() =>
                    updateStatus({
                      missionId: mission.id,
                      body: { status: 'client_review' },
                    })
                  }
                >
                  {content.markDone}
                </Button>
              )}

              <Link
                to={Marketplace_Dashboard_Mission_Path}
                params={{ missionId: mission.id }}
                color="text"
                variant="hoverable"
                label={content.openMissionChat.value}
              >
                <MessageSquare aria-hidden className="size-4" />
              </Link>
            </div>
          </li>
        ))}
      </ul>
    </Container>
  );
};
