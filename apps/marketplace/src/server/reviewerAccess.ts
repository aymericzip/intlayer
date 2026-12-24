import { getSessionUser } from './backend';
import { findReviewerById, parseObjectId } from './reviewers';
import type { ReviewerDocument, SessionUser } from './types';

/** Whether the profile is listed, so that anyone can open it. */
export const isPublicReviewer = ({
  status,
  isHidden,
}: Pick<ReviewerDocument, 'status' | 'isHidden'>): boolean =>
  status === 'active' && !isHidden;

/** Whether a visitor can open a profile that is not listed. */
export const canSeeUnlistedReviewer = (
  { userId }: Pick<ReviewerDocument, 'userId'>,
  user: Pick<SessionUser, 'id' | 'role'> | null
): boolean => user?.role === 'admin' || user?.id === userId;

/**
 * The profile that a request asks for. Profiles not listed yet (pending,
 * suspended, hidden) are only shown to their owner and to the admins.
 *
 * @returns `null` when it does not exist or cannot be shown to the visitor.
 */
export const findVisibleReviewer = async (
  request: Request,
  id: string
): Promise<ReviewerDocument | null> => {
  const reviewerId = parseObjectId(id);
  const reviewer = reviewerId ? await findReviewerById(reviewerId) : null;

  if (!reviewer || isPublicReviewer(reviewer)) return reviewer;

  const user = await getSessionUser(request);

  return canSeeUnlistedReviewer(reviewer, user) ? reviewer : null;
};
