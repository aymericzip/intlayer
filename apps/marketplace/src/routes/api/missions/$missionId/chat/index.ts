import { createFileRoute } from '@tanstack/react-router';
import { jsonResponse, parseJsonBody } from '#/server/http';
import {
  createMessage,
  findMessages,
  markMessagesRead,
  toMessageAPI,
} from '#/server/messages';
import { loadMissionForParticipant } from '#/server/missionAccess';
import { sendMessageBodySchema } from '#/types/reviewer';

export const Route = createFileRoute('/api/missions/$missionId/chat/')({
  server: {
    handlers: {
      /** The latest messages of the mission chat; marks the others' as read. */
      GET: async ({ request, params }) => {
        const participant = await loadMissionForParticipant(
          request,
          params.missionId
        );

        if ('response' in participant) return participant.response;

        const { mission, user } = participant;
        const messages = await findMessages(mission._id);
        await markMessagesRead(mission._id, user.id);

        return jsonResponse(messages.map(toMessageAPI));
      },

      /** Posts a message in the mission chat. */
      POST: async ({ request, params }) => {
        const participant = await loadMissionForParticipant(
          request,
          params.missionId
        );

        if ('response' in participant) return participant.response;

        const body = await parseJsonBody(request, sendMessageBodySchema);

        if ('response' in body) return body.response;

        const message = await createMessage(
          participant.mission._id,
          participant.user.id,
          body.data.content
        );

        return jsonResponse(toMessageAPI(message), { status: 201 });
      },
    },
  },
});
