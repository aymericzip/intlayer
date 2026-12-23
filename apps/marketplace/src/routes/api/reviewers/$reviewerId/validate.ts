import { createFileRoute } from '@tanstack/react-router';
import { getApiMessage } from '#/server/apiMessages';
import { sendEmailInBackground } from '#/server/emails/sendEmail';
import {
  jsonResponse,
  localizedErrorResponse,
  requireAdminUser,
} from '#/server/http';
import { getSiteUrl } from '#/server/missionAccess';
import {
  findReviewerById,
  parseObjectId,
  toReviewerAPI,
  updateReviewer,
} from '#/server/reviewers';

export const Route = createFileRoute('/api/reviewers/$reviewerId/validate')({
  server: {
    handlers: {
      /** Lists a pending profile on the marketplace (admins only). */
      PUT: async ({ request, params }) => {
        const session = await requireAdminUser(request);

        if ('response' in session) return session.response;

        const reviewerId = parseObjectId(params.reviewerId);
        const reviewer = reviewerId ? await findReviewerById(reviewerId) : null;

        if (!reviewer)
          return await localizedErrorResponse(request, 404, 'reviewerNotFound');

        // Already active: still 200, so validating twice is harmless
        if (reviewer.status === 'active') {
          return jsonResponse(toReviewerAPI(reviewer), {
            message: await getApiMessage(request, 'profileAlreadyActive'),
          });
        }

        const updated = await updateReviewer(reviewer._id, {
          status: 'active',
        });

        if (!updated)
          return await localizedErrorResponse(request, 404, 'reviewerNotFound');

        if (updated.email) {
          sendEmailInBackground({
            type: 'reviewerApproved',
            to: updated.email,
            locale: updated.locale,
            props: {
              username: updated.name ?? updated.email,
              dashboardLink: `${getSiteUrl()}/dashboard`,
            },
          });
        }

        return jsonResponse(toReviewerAPI(updated), {
          message: await getApiMessage(request, 'profileValidated'),
        });
      },
    },
  },
});
