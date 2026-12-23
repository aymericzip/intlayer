import { createFileRoute } from '@tanstack/react-router';
import { getSessionUser } from '#/server/backend';
import { jsonResponse, localizedErrorResponse } from '#/server/http';
import {
  findReviewerById,
  parseObjectId,
  toReviewerAPI,
} from '#/server/reviewers';

export const Route = createFileRoute('/api/reviewers/$reviewerId/')({
  server: {
    handlers: {
      /**
       * A reviewer profile. Profiles not listed yet (pending, suspended,
       * hidden) are only shown to their owner and to the admins.
       */
      GET: async ({ request, params }) => {
        const reviewerId = parseObjectId(params.reviewerId);
        const reviewer = reviewerId ? await findReviewerById(reviewerId) : null;

        if (!reviewer)
          return await localizedErrorResponse(request, 404, 'reviewerNotFound');

        if (reviewer.status !== 'active' || reviewer.isHidden) {
          const user = await getSessionUser(request);
          const canSee = user?.role === 'admin' || user?.id === reviewer.userId;

          if (!canSee)
            return await localizedErrorResponse(
              request,
              404,
              'reviewerNotFound'
            );
        }

        return jsonResponse(toReviewerAPI(reviewer));
      },
    },
  },
});
