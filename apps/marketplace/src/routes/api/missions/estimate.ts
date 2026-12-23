import { createFileRoute } from '@tanstack/react-router';
import { countDictionaryWords } from '#/server/backend';
import {
  jsonResponse,
  localizedErrorResponse,
  parseJsonBody,
  requireSessionUser,
} from '#/server/http';
import { estimateMission } from '#/server/missions';
import { estimateMissionBodySchema } from '#/types/reviewer';

export const Route = createFileRoute('/api/missions/estimate')({
  server: {
    handlers: {
      /**
       * Estimates a mission from the words of the selected dictionaries;
       * dictionaries outside the user's projects are not counted.
       */
      POST: async ({ request }) => {
        const session = await requireSessionUser(request);

        if ('response' in session) return session.response;

        const body = await parseJsonBody(request, estimateMissionBodySchema);

        if ('response' in body) return body.response;

        const { dictionaryIds, sourceLocale, pricePerHour } = body.data;
        const wordCount = await countDictionaryWords(request, {
          dictionaryIds,
          locale: sourceLocale,
        }).catch(() => null);

        if (!wordCount) {
          return await localizedErrorResponse(
            request,
            502,
            'dictionariesNotCounted'
          );
        }

        return jsonResponse(estimateMission(wordCount.wordCount, pricePerHour));
      },
    },
  },
});
