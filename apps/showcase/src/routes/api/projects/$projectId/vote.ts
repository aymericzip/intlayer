import { createFileRoute } from '@tanstack/react-router';
import { getSessionUser } from '#/server/backend';
import { parseProjectId, toggleVote } from '#/server/projects';
import { parseJsonBody, voteSchema } from '#/server/requestSchemas';
import {
  errorResponse,
  jsonResponse,
  notFoundResponse,
  unauthenticatedResponse,
} from '#/server/responses';

export const Route = createFileRoute('/api/projects/$projectId/vote')({
  server: {
    handlers: {
      /** Toggles the signed-in user's upvote or downvote. */
      POST: async ({ request, params }) => {
        const user = await getSessionUser(request);

        if (!user) return unauthenticatedResponse();

        const body = await parseJsonBody(request, voteSchema);

        if (!body.success) return errorResponse(400, body.message);

        const projectId = parseProjectId(params.projectId);
        const votes = projectId
          ? await toggleVote(projectId, user.id, body.data.direction)
          : null;

        if (!votes) return notFoundResponse();

        return jsonResponse(votes);
      },
    },
  },
});
