import { createFileRoute } from '@tanstack/react-router';
import { jsonResponse } from '#/server/http';
import { loadMissionForParticipant } from '#/server/missionAccess';
import { toMissionAPI } from '#/server/missions';

export const Route = createFileRoute('/api/missions/$missionId/')({
  server: {
    handlers: {
      /** A mission, for its client or its reviewer. */
      GET: async ({ request, params }) => {
        const participant = await loadMissionForParticipant(
          request,
          params.missionId
        );

        if ('response' in participant) return participant.response;

        return jsonResponse(toMissionAPI(participant.mission));
      },
    },
  },
});
