import { createFileRoute } from '@tanstack/react-router';
import { getApiMessage } from '#/server/apiMessages';
import { sendEmailInBackground } from '#/server/emails/sendEmail';
import {
  getPagination,
  jsonResponse,
  localizedErrorResponse,
  paginatedResponse,
  parseJsonBody,
  requireSessionUser,
} from '#/server/http';
import { getMarketplaceQuery } from '#/server/marketplaceQuery';
import { getSiteUrl } from '#/server/missionAccess';
import {
  createReviewer,
  findMarketplaceReviewers,
  toReviewerAPI,
} from '#/server/reviewers';
import { registerReviewerBodySchema } from '#/types/reviewer';

/** Inbox told of each new reviewer application. */
const APPLICATION_NOTIFICATION_RECIPIENT = 'contact@intlayer.org';

export const Route = createFileRoute('/api/reviewers/')({
  server: {
    handlers: {
      /** Listed reviewers matching the filters, best rated first. */
      GET: async ({ request }) => {
        const { searchParams } = new URL(request.url);
        const pagination = getPagination(searchParams);
        const { reviewers, totalItems } = await findMarketplaceReviewers(
          getMarketplaceQuery(searchParams),
          pagination
        );

        return paginatedResponse(reviewers.map(toReviewerAPI), {
          ...pagination,
          totalItems,
        });
      },

      /** Registers the signed-in user as a reviewer, pending validation. */
      POST: async ({ request }) => {
        const session = await requireSessionUser(request);

        if ('response' in session) return session.response;

        const body = await parseJsonBody(request, registerReviewerBodySchema);

        if ('response' in body) return body.response;

        const { user } = session;
        const reviewer = await createReviewer(user, body.data);

        if (!reviewer) {
          return await localizedErrorResponse(
            request,
            409,
            'alreadyRegistered'
          );
        }

        sendEmailInBackground({
          type: 'reviewerApplication',
          to: APPLICATION_NOTIFICATION_RECIPIENT,
          props: {
            username: user.name ?? user.email ?? user.id,
            userEmail: user.email ?? '',
            profileLink: `${getSiteUrl()}/admin/reviewers/${reviewer._id.toHexString()}`,
          },
        });

        return jsonResponse(toReviewerAPI(reviewer), {
          status: 201,
          message: await getApiMessage(request, 'registered'),
        });
      },
    },
  },
});
