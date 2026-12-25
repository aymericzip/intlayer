import type { ReactNode } from 'react';
import { useIntlayer } from 'react-intlayer';
import type { MissionStatus } from '#/types/reviewer';

/** Translated name of each mission status. */
export const useMissionStatusLabels = (): Record<MissionStatus, ReactNode> => {
  const content = useIntlayer('reviewer-mission-page');

  return {
    pending: content.statusPending,
    accepted: content.statusAccepted,
    in_progress: content.statusInProgress,
    reviewer_review: content.statusReviewerReview,
    client_review: content.statusClientReview,
    completed: content.statusCompleted,
    canceled: content.statusCanceled,
  };
};
