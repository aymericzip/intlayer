import { createFileRoute } from '@tanstack/react-router';
import { getApiMessage } from '#/server/apiMessages';
import { countDictionaryWords } from '#/server/backend';
import { sendEmailInBackground } from '#/server/emails/sendEmail';
import {
  getPagination,
  jsonResponse,
  localizedErrorResponse,
  paginatedResponse,
  parseJsonBody,
  requireSessionUser,
} from '#/server/http';
import { getSiteUrl } from '#/server/missionAccess';
import {
  createMission,
  estimateMission,
  findMissions,
  toMissionAPI,
} from '#/server/missions';
import {
  findReviewerById,
  findReviewerIdOfUser,
  parseObjectId,
} from '#/server/reviewers';
import { createMissionBodySchema } from '#/types/reviewer';

export const Route = createFileRoute('/api/missions/')({
  server: {
    handlers: {
      /**
       * Missions of the signed-in user: booked as a client (default) or
       * received as a reviewer (`?role=reviewer`).
       */
      GET: async ({ request }) => {
        const session = await requireSessionUser(request);

        if ('response' in session) return session.response;

        const { searchParams } = new URL(request.url);
        const pagination = getPagination(searchParams);

        if (searchParams.get('role') === 'reviewer') {
          const reviewerId = await findReviewerIdOfUser(session.user.id);

          if (!reviewerId) {
            return paginatedResponse([], { ...pagination, totalItems: 0 });
          }

          const { missions, totalItems } = await findMissions(
            { reviewerId },
            pagination
          );

          return paginatedResponse(missions.map(toMissionAPI), {
            ...pagination,
            totalItems,
          });
        }

        const { missions, totalItems } = await findMissions(
          { clientUserId: session.user.id },
          pagination
        );

        return paginatedResponse(missions.map(toMissionAPI), {
          ...pagination,
          totalItems,
        });
      },

      /** Books a reviewer, at their current price. */
      POST: async ({ request }) => {
        const session = await requireSessionUser(request);

        if ('response' in session) return session.response;

        const body = await parseJsonBody(request, createMissionBodySchema);

        if ('response' in body) return body.response;

        const { user } = session;
        const reviewerId = parseObjectId(body.data.reviewerId);
        const reviewer = reviewerId ? await findReviewerById(reviewerId) : null;

        if (!reviewer)
          return await localizedErrorResponse(request, 404, 'reviewerNotFound');

        if (reviewer.status !== 'active') {
          return await localizedErrorResponse(
            request,
            409,
            'reviewerNotAvailable'
          );
        }

        if (reviewer.userId === user.id) {
          return await localizedErrorResponse(request, 400, 'cannotBookSelf');
        }

        // Only the dictionaries of the client's projects are attached
        const wordCount = await countDictionaryWords(request, {
          dictionaryIds: body.data.dictionaryIds ?? [],
          locale: body.data.sourceLocale,
        }).catch(() => null);

        if (!wordCount) {
          return await localizedErrorResponse(
            request,
            502,
            'dictionariesNotCounted'
          );
        }

        const mission = await createMission(user, {
          reviewerId: reviewer._id,
          projectId: body.data.projectId,
          dictionaryIds: wordCount.dictionaryIds,
          sourceLocale: body.data.sourceLocale,
          targetLocales: body.data.targetLocales ?? [],
          pricePerHour: reviewer.pricePerHour,
          notes: body.data.notes,
          ...estimateMission(wordCount.wordCount, reviewer.pricePerHour),
        });

        const missionLink = `${getSiteUrl()}/dashboard/mission/${mission._id.toHexString()}`;

        if (user.email) {
          sendEmailInBackground({
            type: 'missionRequestedClient',
            to: user.email,
            locale: user.locale,
            props: {
              clientUsername: user.name ?? user.email,
              reviewerName: reviewer.name ?? 'the reviewer',
              missionLink,
            },
          });
        }

        if (reviewer.email) {
          sendEmailInBackground({
            type: 'missionRequestedReviewer',
            to: reviewer.email,
            locale: reviewer.locale,
            props: {
              reviewerUsername: reviewer.name ?? reviewer.email,
              clientName: user.name ?? user.email ?? user.id,
              sourceLocale: body.data.sourceLocale ?? '—',
              targetLocales: body.data.targetLocales ?? [],
              notes: body.data.notes,
              missionLink,
            },
          });
        }

        return jsonResponse(toMissionAPI(mission), {
          status: 201,
          message: await getApiMessage(request, 'missionCreated'),
        });
      },
    },
  },
});
