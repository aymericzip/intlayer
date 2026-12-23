import { createFileRoute } from '@tanstack/react-router';
import { getApiMessage } from '#/server/apiMessages';
import { sendEmailInBackground } from '#/server/emails/sendEmail';
import {
  jsonResponse,
  localizedErrorResponse,
  parseJsonBody,
  requireSessionUser,
} from '#/server/http';
import { findReviewerById, parseObjectId } from '#/server/reviewers';
import { contactReviewerBodySchema } from '#/types/reviewer';

export const Route = createFileRoute('/api/reviewers/$reviewerId/contact')({
  server: {
    handlers: {
      /**
       * E-mails a message to a reviewer. Signed in only, so the reviewer knows
       * who wrote and anonymous callers cannot spam reviewers.
       */
      POST: async ({ request, params }) => {
        const session = await requireSessionUser(request);

        if ('response' in session) return session.response;

        const body = await parseJsonBody(request, contactReviewerBodySchema);

        if ('response' in body) return body.response;

        const reviewerId = parseObjectId(params.reviewerId);
        const reviewer = reviewerId ? await findReviewerById(reviewerId) : null;

        if (reviewer?.status !== 'active') {
          return await localizedErrorResponse(request, 404, 'reviewerNotFound');
        }

        const { user } = session;

        if (reviewer.email) {
          sendEmailInBackground({
            type: 'reviewerContactInquiry',
            to: reviewer.email,
            locale: reviewer.locale,
            props: {
              reviewerUsername: reviewer.name ?? reviewer.email,
              clientName: `${user.name ?? user.email ?? user.id} (${user.email ?? ''})`,
              message: body.data.message,
            },
          });
        }

        return jsonResponse(null, {
          message: await getApiMessage(request, 'messageSent'),
        });
      },
    },
  },
});
