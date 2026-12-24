import { createFileRoute } from '@tanstack/react-router';
import { jsonResponse, localizedErrorResponse } from '#/server/http';
import { findVisibleReviewer } from '#/server/reviewerAccess';
import { toReviewerAPI } from '#/server/reviewers';

export const Route = createFileRoute('/api/reviewers/$reviewerId/')({
  server: {
    handlers: {
      /** A reviewer profile, when the visitor can see it. */
      GET: async ({ request, params }) => {
        const reviewer = await findVisibleReviewer(request, params.reviewerId);

        if (!reviewer)
          return await localizedErrorResponse(request, 404, 'reviewerNotFound');

        return jsonResponse(toReviewerAPI(reviewer));
      },
    },
  },
});
