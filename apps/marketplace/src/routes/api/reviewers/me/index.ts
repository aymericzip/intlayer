import { createFileRoute } from '@tanstack/react-router';
import { getApiMessage } from '#/server/apiMessages';
import {
  jsonResponse,
  localizedErrorResponse,
  parseJsonBody,
  requireSessionUser,
} from '#/server/http';
import { deletePictures } from '#/server/pictures';
import {
  deleteReviewer,
  findReviewerOfUser,
  toReviewerAPI,
  updateReviewer,
} from '#/server/reviewers';
import { updateReviewerBodySchema } from '#/types/reviewer';

export const Route = createFileRoute('/api/reviewers/me/')({
  server: {
    handlers: {
      /** The signed-in user's profile, `null` when they have none. */
      GET: async ({ request }) => {
        const session = await requireSessionUser(request);

        if ('response' in session) return session.response;

        const reviewer = await findReviewerOfUser(session.user);

        return jsonResponse(reviewer ? toReviewerAPI(reviewer) : null);
      },

      /** Updates the editable fields of the signed-in user's profile. */
      PUT: async ({ request }) => {
        const session = await requireSessionUser(request);

        if ('response' in session) return session.response;

        const body = await parseJsonBody(request, updateReviewerBodySchema);

        if ('response' in body) return body.response;

        const reviewer = await findReviewerOfUser(session.user);
        const updated = reviewer
          ? await updateReviewer(reviewer._id, body.data)
          : null;

        if (!updated)
          return await localizedErrorResponse(request, 404, 'reviewerNotFound');

        return jsonResponse(toReviewerAPI(updated), {
          message: await getApiMessage(request, 'profileUpdated'),
        });
      },

      /** Deletes the signed-in user's profile and its pictures. */
      DELETE: async ({ request }) => {
        const session = await requireSessionUser(request);

        if ('response' in session) return session.response;

        const reviewer = await findReviewerOfUser(session.user);

        if (!reviewer)
          return await localizedErrorResponse(request, 404, 'reviewerNotFound');

        await Promise.all([
          deleteReviewer(reviewer._id),
          deletePictures(reviewer._id),
        ]);

        return jsonResponse(null, {
          message: await getApiMessage(request, 'profileDeleted'),
        });
      },
    },
  },
});
