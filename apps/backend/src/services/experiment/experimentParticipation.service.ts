import { createHash } from 'node:crypto';
import {
  AnalyticsExperimentGoalModel,
  AnalyticsExperimentParticipantModel,
} from '@schemas/analyticsExperiment.schema';
import type { AnyBulkWriteOperation, Types } from 'mongoose';
import type {
  AnalyticsExperimentGoalSchema,
  AnalyticsExperimentParticipantSchema,
  IncomingAnalyticsEvent,
} from '@/types/analytics.types';

/** Node type of the exposures the SDK records on each page view of an arm. */
export const EXPERIMENT_NODE_TYPE = 'experiment';

/**
 * One-way hash of a flag visitor id: no reversible identifier is stored.
 *
 * @param visitorId - Value of the `INTLAYER_VISITOR` cookie.
 */
export const hashVisitorId = (visitorId: string): string =>
  createHash('sha256').update(`visitor:${visitorId}`).digest('hex');

/** Participation of a visitor, as attribution reads it. */
export type VisitorParticipation = {
  experimentKey: string;
  variant: string;
  locale?: string;
  firstExposedAt: Date;
};

/** Exposure of an experiment arm recorded by the SDK on a page view. */
const isExperimentExposure = (event: IncomingAnalyticsEvent): boolean =>
  event.type === 'content_exposure' &&
  event.nodeType === EXPERIMENT_NODE_TYPE &&
  Boolean(event.experimentKey) &&
  Boolean(event.variant);

/**
 * `track()` goal sent on its own. A goal an older SDK already attributed to an
 * arm (`experimentKey` set) is left to the counters.
 */
const isGoal = (event: IncomingAnalyticsEvent): boolean =>
  event.type === 'conversion' && Boolean(event.goal) && !event.experimentKey;

/**
 * Goals of a batch attributed to the experiments of its visitor: one goal per
 * participation that started before it.
 *
 * @param events - Sanitized events of the batch.
 * @param participations - Experiments of the visitor.
 */
export const attributeGoals = (
  events: readonly IncomingAnalyticsEvent[],
  participations: readonly VisitorParticipation[]
): (IncomingAnalyticsEvent & { participation: VisitorParticipation })[] =>
  events
    .filter(isGoal)
    .flatMap((event) =>
      participations
        .filter(
          (participation) => participation.firstExposedAt.getTime() <= event.t
        )
        .map((participation) => ({ ...event, participation }))
    );

/**
 * Records the experiment activity of one visitor: its participations (first
 * exposure of each experiment), the pages it visits as a participant, and the
 * `track()` goals it reaches after entering an experiment. Results then count
 * visitors, not page views, and a goal reached on any page is attributed.
 *
 * @param projectId - Project of the events.
 * @param visitorId - Flag visitor id sent by the SDK.
 * @param events - Sanitized events of the batch.
 * @returns The goals attributed to an arm, for the daily counters.
 */
export const recordExperimentActivity = async (
  projectId: Types.ObjectId,
  visitorId: string,
  events: readonly IncomingAnalyticsEvent[]
): Promise<IncomingAnalyticsEvent[]> => {
  const exposures = events.filter(isExperimentExposure);
  const hasGoals = events.some(isGoal);

  if (exposures.length === 0 && !hasGoals) return [];

  const visitorHash = hashVisitorId(visitorId);

  if (exposures.length > 0) {
    const participantOperations: AnyBulkWriteOperation<AnalyticsExperimentParticipantSchema>[] =
      exposures.map((exposure) => ({
        updateOne: {
          filter: {
            projectId,
            experimentKey: exposure.experimentKey,
            visitorHash,
          },
          update: {
            $setOnInsert: {
              projectId,
              experimentKey: exposure.experimentKey,
              visitorHash,
              variant: exposure.variant,
              locale: exposure.locale,
            },
            $min: { firstExposedAt: new Date(exposure.t) },
          },
          upsert: true,
        },
      }));

    await AnalyticsExperimentParticipantModel.bulkWrite(participantOperations, {
      ordered: false,
    });
  }

  const participations = (
    await AnalyticsExperimentParticipantModel.find(
      { projectId, visitorHash },
      { experimentKey: 1, variant: 1, locale: 1, firstExposedAt: 1 }
    ).lean<VisitorParticipation[]>()
  ).map(({ experimentKey, variant, locale, firstExposedAt }) => ({
    experimentKey,
    variant,
    locale,
    firstExposedAt,
  }));

  if (participations.length === 0) return [];

  const participationByKey = new Map(
    participations.map((participation) => [
      participation.experimentKey,
      participation,
    ])
  );

  const toGoalOperation = (
    participation: VisitorParticipation,
    kind: 'event' | 'page',
    name: string,
    event: IncomingAnalyticsEvent
  ): AnyBulkWriteOperation<AnalyticsExperimentGoalSchema> => ({
    updateOne: {
      filter: {
        projectId,
        experimentKey: participation.experimentKey,
        visitorHash,
        kind,
        name,
      },
      update: {
        $setOnInsert: {
          projectId,
          experimentKey: participation.experimentKey,
          visitorHash,
          variant: participation.variant,
          locale: participation.locale,
          kind,
          name,
        },
        $min: { firstReachedAt: new Date(event.t) },
        $inc: {
          count: 1,
          valueSum: kind === 'event' ? (event.value ?? 0) : 0,
        },
      },
      upsert: true,
    },
  });

  const attributedGoals = attributeGoals(events, participations);
  const goalOperations: AnyBulkWriteOperation<AnalyticsExperimentGoalSchema>[] =
    [
      ...exposures.flatMap((exposure) => {
        const participation = participationByKey.get(
          exposure.experimentKey ?? ''
        );

        return participation && exposure.url
          ? [toGoalOperation(participation, 'page', exposure.url, exposure)]
          : [];
      }),
      ...attributedGoals.map(({ participation, ...event }) =>
        toGoalOperation(participation, 'event', event.goal ?? '', event)
      ),
    ];

  if (goalOperations.length > 0) {
    await AnalyticsExperimentGoalModel.bulkWrite(goalOperations, {
      ordered: false,
    });
  }

  return attributedGoals.map(({ participation, ...event }) => ({
    ...event,
    experimentKey: participation.experimentKey,
    variant: participation.variant,
  }));
};
