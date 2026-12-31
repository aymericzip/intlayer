import { createHash } from 'node:crypto';
import {
  type AnalyticsProfile,
  DEVICE_TRAITS,
  type VisitorAttributes,
  type VisitorDevice,
  type VisitorDevices,
  type VisitorFilter,
  PAGE_FLOW_ENTRANCE,
  TEAM_PROFILE,
} from '@intlayer/backend-contract/analytics';
import {
  AnalyticsLiveActivityModel,
  AnalyticsPageTransitionModel,
  AnalyticsRollupModel,
  AnalyticsShortTermRollupModel,
  AnalyticsVisitorModel,
} from '@schemas/analyticsEvent.schema';
import { ProjectModel } from '@schemas/project.schema';
import {
  normalizePagePath,
  recordJourney,
} from '@services/analyticsFunnel/journey.service';
import {
  countVisitNavigations,
  countVisitViews,
  readVisits,
  type ViewRow,
  type WindowViews,
} from '@services/analyticsVisits';
import { recordExperimentActivity } from '@services/experiment/experimentParticipation.service';
import { fetchPublicHttpUrl, UnsafeUrlError } from '@utils/isPublicUrl';
import {
  APPLICATION_URL_FIELDS,
  getProjectApplicationURLs,
} from '@utils/projectApplicationURLs';
import {
  getVisitorCondition,
  type VisitorCondition,
} from '@utils/visitorFilter';
import { load } from 'cheerio';
import type { AnyBulkWriteOperation, Types } from 'mongoose';
import type {
  AnalyticsLiveActivity,
  AnalyticsLiveActivitySchema,
  AnalyticsOverviewRow,
  AnalyticsPageTransitionSchema,
  AnalyticsRollupSchema,
  AnalyticsShortTermRollupSchema,
  AnalyticsVisitorSchema,
  AudienceBreakdownRow,
  AudienceGranularity,
  AudienceRange,
  AudienceSeriesPoint,
  AudienceStats,
  ContentStatRow,
  IncomingAnalyticsEvent,
  LiveVisitor,
  LiveVisitorFlow,
  LiveVisitorFlowStep,
  PageFlow,
  PageFlowLink,
  PageFlowNode,
  PageMetadata,
  VisitorFields,
} from '@/types/analytics.types';
import type { ProjectAnalyticsAuth } from '@/types/project.types';

/**
 * Context for one ingestion request, used to attribute anonymous visitors.
 */
export type IngestContext = {
  /** Raw client session id (hashed before storage). */
  sessionId?: string;
  /**
   * Flag visitor id (hashed before storage), sent with experiment activity:
   * the unit experiment results count.
   */
  visitorId?: string;
  /** ISO country code derived from the request, `ZZ` when unknown. */
  country?: string;
  /** City derived from the request's CDN geo headers. */
  city?: string;
  /** Domain of the page, without `www.`. */
  domain?: string;
  /** Locales of the project, stripped from the paths of the journeys. */
  locales?: string[];
  /** City-level latitude derived from the request's CDN geo headers. */
  latitude?: number;
  /** City-level longitude derived from the request's CDN geo headers. */
  longitude?: number;
  /** `team` for the members of the project. */
  profile?: AnalyticsProfile;
  /** Keyed hash of the signed-in user of the app. */
  userHash?: string;
  /** Attributes of the user, by name. */
  session?: Record<string, string>;
  /** Device of the visitor. */
  device?: VisitorDevice;
};

/** One-way hash of a session id so no reversible identifier is stored. */
const hashSession = (sessionId: string): string =>
  createHash('sha256').update(sessionId).digest('hex');

/** How far in the past a client timestamp may claim to be (7 days). */
const MAX_EVENT_AGE_MS = 7 * 24 * 60 * 60 * 1000;
/** How far in the future a client timestamp may claim to be (1 hour of skew). */
const MAX_EVENT_SKEW_MS = 60 * 60 * 1000;
/** Per-field length caps — the endpoint is public, so nothing is trusted. */
const FIELD_LENGTH_LIMITS = {
  url: 512,
  locale: 35,
  ref: 256,
  dictionaryKey: 256,
  keyPath: 512,
  nodeType: 64,
  variant: 128,
  experimentKey: 256,
  goal: 128,
} as const;

const VALID_EVENT_TYPES: ReadonlySet<string> = new Set([
  'page_view',
  'content_exposure',
  'conversion',
]);

/** Returns the value when it is a string, truncated to `maxLength`; else `undefined`. */
const sanitizeString = (
  value: unknown,
  maxLength: number
): string | undefined =>
  typeof value === 'string' ? value.slice(0, maxLength) : undefined;

/**
 * Validates and normalizes one client-supplied event. The ingestion endpoint is
 * public: every field is attacker-controlled, so anything malformed is dropped
 * or clamped rather than trusted (a bad timestamp must not throw and a
 * non-finite `value` must never reach a `$inc`).
 *
 * @param event - The raw event from the request body.
 * @returns The sanitized event, or `null` when the event is not salvageable.
 */
const sanitizeEvent = (
  event: IncomingAnalyticsEvent
): IncomingAnalyticsEvent | null => {
  if (typeof event !== 'object' || event === null) return null;
  if (!VALID_EVENT_TYPES.has(event.type)) return null;

  const now = Date.now();
  const t =
    typeof event.t === 'number' &&
    Number.isFinite(event.t) &&
    event.t > now - MAX_EVENT_AGE_MS &&
    event.t < now + MAX_EVENT_SKEW_MS
      ? event.t
      : now;

  const value =
    typeof event.value === 'number' && Number.isFinite(event.value)
      ? event.value
      : undefined;

  const count =
    typeof event.count === 'number' && Number.isFinite(event.count)
      ? event.count
      : undefined;

  return {
    type: event.type,
    t,
    locale: sanitizeString(event.locale, FIELD_LENGTH_LIMITS.locale) ?? '',
    url: sanitizeString(event.url, FIELD_LENGTH_LIMITS.url) ?? '',
    ref: sanitizeString(event.ref, FIELD_LENGTH_LIMITS.ref),
    dictionaryKey: sanitizeString(
      event.dictionaryKey,
      FIELD_LENGTH_LIMITS.dictionaryKey
    ),
    keyPath: sanitizeString(event.keyPath, FIELD_LENGTH_LIMITS.keyPath),
    nodeType: sanitizeString(event.nodeType, FIELD_LENGTH_LIMITS.nodeType),
    variant: sanitizeString(event.variant, FIELD_LENGTH_LIMITS.variant),
    experimentKey: sanitizeString(
      event.experimentKey,
      FIELD_LENGTH_LIMITS.experimentKey
    ),
    goal: sanitizeString(event.goal, FIELD_LENGTH_LIMITS.goal),
    count,
    value,
  };
};

/** Field separator that will not appear inside content values. */
const DEDUP_SEPARATOR = '';

/** A project resolved from a public credential. */
export type AnalyticsIngestProject = {
  id: Types.ObjectId;
  /** Declared application URL, the only site events may come from. */
  /** Domains its pages are accepted from. */
  applicationURLs: string[];
  /** Declared locales. */
  locales: string[];
  /** `analytics.auth` of the project, then of each environment. */
  analyticsAuth: ProjectAnalyticsAuth[];
};

/**
 * Resolves the project behind a public credential, with the URLs of its environments.
 *
 * @param credential - Project id of a verified token, or public client id.
 * @returns The project, or `null` when unknown.
 */
export const resolveIngestProject = async (
  credential: { projectId: string } | { clientId: string }
): Promise<AnalyticsIngestProject | null> => {
  const project = await ProjectModel.findOne(
    'projectId' in credential
      ? { _id: credential.projectId }
      : { 'oAuth2Access.clientId': credential.clientId }
  )
    .select(
      `_id configuration.internationalization.locales configuration.analytics.auth environments.configuration.analytics.auth ${APPLICATION_URL_FIELDS}`
    )
    .lean();

  if (!project) return null;

  return {
    id: project._id,
    applicationURLs: getProjectApplicationURLs(project),
    locales: (project.configuration?.internationalization?.locales ?? []).map(
      String
    ),
    analyticsAuth: [
      project.configuration,
      ...(project.environments ?? []).map(({ configuration }) => configuration),
    ].flatMap((configuration) => configuration?.analytics?.auth ?? []),
  };
};

/** UTC day bucket (`YYYY-MM-DD`) for a client timestamp. */
const toDay = (timestamp: number): string =>
  new Date(timestamp).toISOString().slice(0, 10);

/**
 * Width of a short-term page-view slot, in minutes. Twelve slots make up the
 * `1h` series and twelve slots aggregate into each point of the `24h` series.
 */
const SHORT_TERM_SLOT_MINUTES = 5;

/** UTC slot bucket (`YYYY-MM-DDTHH:mm`) for a timestamp, floored to the slot. */
const toSlot = (timestamp: number): string => {
  const date = new Date(timestamp);
  date.setUTCSeconds(0, 0);
  date.setUTCMinutes(
    Math.floor(date.getUTCMinutes() / SHORT_TERM_SLOT_MINUTES) *
      SHORT_TERM_SLOT_MINUTES
  );
  return date.toISOString().slice(0, 16);
};

/** One sub-day page-view counter accumulated while reading an ingest batch. */
type SlotViewCounter = {
  /** UTC slot start the views fall into. */
  slot: string;
  /** Locale the views were served in. */
  locale: string;
  /** Pathname the views were recorded on. */
  url: string;
  /** Views accumulated for this slot + locale + url. */
  views: number;
};

/** Builds the stable per-dimension upsert key for a rollup counter. */
const buildDedupKey = (parts: (string | undefined)[]): string =>
  parts.map((part) => part ?? '').join(DEDUP_SEPARATOR);

/** Length of the `live` audience window, in minutes. */
export const LIVE_WINDOW_MINUTES = 30;

const MINUTE_MS = 60 * 1000;

/** UTC minute bucket (`YYYY-MM-DDTHH:mm`) for a timestamp. */
const toMinute = (timestamp: number): string =>
  new Date(timestamp).toISOString().slice(0, 16);

/** Activity of the flushing session on one page during one minute. */
export type LiveActivityCounter = {
  /** UTC minute, `YYYY-MM-DDTHH:mm`. */
  minute: string;
  /** Pathname the session was active on. */
  url: string;
  /** Locale the session was using. */
  locale?: string;
  /** Page views in that minute; other event types only mark activity. */
  views: number;
  /** Earliest event time on the page within the minute (epoch ms). */
  firstSeenAt: number;
  /** Latest event time on the page within the minute (epoch ms). */
  lastSeenAt: number;
};

/**
 * Folds a flush of sanitized events into per-minute, per-page activity for the
 * `live` view. Any event type marks the session active (a reader scrolling a
 * page still sends exposures); only page views are counted as views. Events
 * older than the live window are skipped, and client clocks running ahead are
 * clamped to `now` so a future minute never shows up.
 *
 * @param events - Sanitized events of one flush.
 * @param now - Server time of the flush (epoch ms).
 * @returns One counter per minute + url + locale.
 */
export const collectLiveActivity = (
  events: IncomingAnalyticsEvent[],
  now: number
): LiveActivityCounter[] => {
  const windowStart = now - LIVE_WINDOW_MINUTES * MINUTE_MS;
  const counters = new Map<string, LiveActivityCounter>();

  for (const event of events) {
    if (!event.url || event.t < windowStart) continue;

    const eventTime = Math.min(event.t, now);
    const minute = toMinute(eventTime);
    const counterKey = buildDedupKey([minute, event.url, event.locale]);
    const views =
      event.type === 'page_view'
        ? Math.max(1, Math.min(event.count ?? 1, 10_000))
        : 0;
    const counter = counters.get(counterKey);

    if (counter) {
      counter.views += views;
      counter.firstSeenAt = Math.min(counter.firstSeenAt, eventTime);
      counter.lastSeenAt = Math.max(counter.lastSeenAt, eventTime);
    } else {
      counters.set(counterKey, {
        minute,
        url: event.url,
        locale: event.locale || undefined,
        views,
        firstSeenAt: eventTime,
        lastSeenAt: eventTime,
      });
    }
  }

  return [...counters.values()];
};

/**
 * Profile of an upsert filter: `null` matches the counters without the field,
 * so the visitors without a profile keep adding to theirs.
 */
const toProfileField = (profile: AnalyticsProfile | undefined) =>
  profile ? { profile } : { profile: null as unknown as undefined };

/** `fromUrl` of a navigation that opened a session (no previous page). */
export { PAGE_FLOW_ENTRANCE };

/** Inactivity after which the next page view opens a new session (GA's 30 min). */
const SESSION_TIMEOUT_MS = 30 * MINUTE_MS;

/** One daily page-to-page navigation counter accumulated from a flush. */
export type PageTransitionCounter = {
  /** UTC day of the navigation, `YYYY-MM-DD`. */
  day: string;
  fromUrl: string;
  toUrl: string;
  count: number;
};

/**
 * Turns a session's page views into page-to-page navigations. The first view
 * links to the session's previous page when it is recent enough, else it opens
 * the session ({@link PAGE_FLOW_ENTRANCE}); reloads (same page twice) are not
 * navigations. A previous page *newer* than the first view means this flush
 * arrived late: its first view is not linked to anything rather than guessed.
 *
 * @param pageViews - The flush's page views, in any order.
 * @param previousPage - The session's latest known page before this flush.
 * @returns One counter per day + transition.
 */
export const collectPageTransitions = (
  pageViews: { url: string; t: number }[],
  previousPage?: { url: string; lastSeenAt: number }
): PageTransitionCounter[] => {
  const counters = new Map<string, PageTransitionCounter>();
  const orderedViews = [...pageViews].sort((viewA, viewB) => viewA.t - viewB.t);
  let previous = previousPage
    ? { url: previousPage.url, t: previousPage.lastSeenAt }
    : undefined;

  for (const view of orderedViews) {
    const elapsed = previous ? view.t - previous.t : Number.POSITIVE_INFINITY;
    const fromUrl =
      elapsed < 0
        ? undefined
        : elapsed > SESSION_TIMEOUT_MS
          ? PAGE_FLOW_ENTRANCE
          : previous?.url;

    if (fromUrl && fromUrl !== view.url) {
      const day = toDay(view.t);
      const counterKey = buildDedupKey([day, fromUrl, view.url]);
      const counter = counters.get(counterKey);

      if (counter) {
        counter.count += 1;
      } else {
        counters.set(counterKey, { day, fromUrl, toUrl: view.url, count: 1 });
      }
    }

    previous = { url: view.url, t: view.t };
  }

  return [...counters.values()];
};

/**
 * Records the page-to-page navigations of a flush, linking its first page
 * view to the session's latest activity. Must run before the flush's own live
 * activity is written, which would otherwise be read as the previous page.
 */
const recordPageTransitions = async (
  projectId: Types.ObjectId,
  sessionHash: string,
  events: IncomingAnalyticsEvent[],
  profile: AnalyticsProfile | undefined
): Promise<void> => {
  const pageViews = events
    .filter((event) => event.type === 'page_view' && event.url)
    .map(({ url, t }) => ({ url, t }));

  if (pageViews.length === 0) return;

  const previousActivity = await AnalyticsLiveActivityModel.findOne(
    { projectId, sessionHash },
    { url: 1, lastSeenAt: 1 }
  )
    .sort({ lastSeenAt: -1 })
    .lean<{ url: string; lastSeenAt?: Date } | null>();

  const transitions = collectPageTransitions(
    pageViews,
    previousActivity?.lastSeenAt
      ? {
          url: previousActivity.url,
          lastSeenAt: previousActivity.lastSeenAt.getTime(),
        }
      : undefined
  );

  if (transitions.length === 0) return;

  const profileField = toProfileField(profile);

  const operations: AnyBulkWriteOperation<AnalyticsPageTransitionSchema>[] =
    transitions.map(({ day, fromUrl, toUrl, count }) => ({
      updateOne: {
        filter: { projectId, day, fromUrl, toUrl, ...profileField },
        update: {
          $setOnInsert: { projectId, day, fromUrl, toUrl, ...profileField },
          $inc: { count },
        },
        upsert: true,
      },
    }));

  await AnalyticsPageTransitionModel.bulkWrite(operations, { ordered: false });
};

/**
 * Ingests a batch of client events into daily rollups for a project.
 *
 * Every event maps to one counter increment; identical dimensions within (and
 * across) batches collapse onto the same document via an upsert on `dedupKey`.
 * Page views are additionally mirrored into short-lived sub-day counters, which
 * the `1h` / `24h` audience windows read instead of the daily rollups.
 *
 * @param projectId - The resolved owning project.
 * @param events - The events from one client flush.
 * @param context - Session + geo context for anonymous visitor attribution.
 */
export const ingestEvents = async (
  projectId: Types.ObjectId,
  events: IncomingAnalyticsEvent[],
  context: IngestContext = {}
): Promise<void> => {
  const { profile, session, userHash, domain } = context;
  const visitor: VisitorFields = {
    ...(profile && { profile }),
    ...(userHash && { isSignedIn: true }),
    ...(session && { session }),
  };
  // Trait by trait: a batch sent without a token does not know the screen
  const deviceFields = Object.fromEntries(
    Object.entries(context.device ?? {}).map(([trait, value]) => [
      `device.${trait}`,
      value,
    ])
  );
  const visitorFields = { ...visitor, ...deviceFields };
  const hasVisitorFields = Object.keys(visitorFields).length > 0;
  const isTeam = profile === TEAM_PROFILE;
  const operations: AnyBulkWriteOperation<AnalyticsRollupSchema>[] = [];
  // Distinct (day → locale) markers for this session, to record visitors once.
  const visitorDays = new Map<string, string | undefined>();
  // Page views per slot + locale + url, backing the sub-day audience windows.
  const slotViews = new Map<string, SlotViewCounter>();
  // Sanitized events, replayed into the per-minute live activity afterwards.
  const sanitizedEvents: IncomingAnalyticsEvent[] = [];

  for (const rawEvent of events) {
    const event = sanitizeEvent(rawEvent);
    // The tests of the team must not weigh on the results of an experiment
    if (event && !(isTeam && event.experimentKey)) sanitizedEvents.push(event);
  }

  // Goals of the batch attributed to the experiments of the visitor, counted
  // like the goals an older SDK attributed itself
  const attributedGoals =
    context.visitorId && !isTeam
      ? await recordExperimentActivity(
          projectId,
          context.visitorId,
          sanitizedEvents
        )
      : [];

  for (const event of [...sanitizedEvents, ...attributedGoals]) {
    const day = toDay(event.t);
    const increment = Math.max(1, Math.min(event.count ?? 1, 10_000));

    // Remember which days this session was active on (page views only, so a
    // background exposure flush doesn't inflate the visitor count).
    if (event.type === 'page_view') {
      visitorDays.set(day, event.locale ?? visitorDays.get(day));

      const slot = toSlot(event.t);
      const slotKey = buildDedupKey([slot, event.locale, event.url]);
      const counter = slotViews.get(slotKey);

      if (counter) {
        counter.views += increment;
      } else {
        slotViews.set(slotKey, {
          slot,
          locale: event.locale,
          url: event.url,
          views: increment,
        });
      }
    }

    let dimensions: Partial<AnalyticsRollupSchema> = {};

    if (event.type === 'page_view') {
      dimensions = { url: event.url, locale: event.locale };
    } else if (event.type === 'content_exposure') {
      if (!event.dictionaryKey) continue;
      dimensions = {
        dictionaryKey: event.dictionaryKey,
        keyPath: event.keyPath,
        locale: event.locale,
        nodeType: event.nodeType,
        experimentKey: event.experimentKey,
        variant: event.variant,
        // Experiment exposures keep their page: page goals are counted on it
        ...(event.nodeType === 'experiment' ? { url: event.url } : {}),
      };
    } else if (event.type === 'conversion') {
      // A goal on its own (`track()`), or attributed to an experiment arm
      if (!event.goal) continue;
      dimensions = {
        experimentKey: event.experimentKey,
        variant: event.variant,
        goal: event.goal,
        locale: event.locale,
      };
    } else {
      continue;
    }

    const dedupKey = buildDedupKey([
      event.type,
      day,
      dimensions.url,
      dimensions.locale,
      dimensions.dictionaryKey,
      dimensions.keyPath,
      dimensions.nodeType,
      dimensions.variant,
      dimensions.experimentKey,
      dimensions.goal,
      // Only when set, to keep the keys of the existing counters
      ...(profile ? [profile] : []),
    ]);

    operations.push({
      updateOne: {
        filter: { projectId, dedupKey },
        update: {
          $setOnInsert: {
            projectId,
            day,
            type: event.type,
            ...dimensions,
            ...(profile && { profile }),
          },
          $inc: {
            count: increment,
            valueSum: event.type === 'conversion' ? (event.value ?? 0) : 0,
          },
        },
        upsert: true,
      },
    });
  }

  // Record one anonymous visitor marker per active day for this session.
  if (context.sessionId && visitorDays.size > 0) {
    // A signed-in user counts once a day, whatever the tab or the device
    const visitorHash = userHash ?? hashSession(context.sessionId);
    const country = context.country ?? 'ZZ';

    const visitorOperations: AnyBulkWriteOperation<AnalyticsVisitorSchema>[] = [
      ...visitorDays,
    ].map(([day, locale]) => ({
      updateOne: {
        filter: { projectId, day, sessionHash: visitorHash },
        update: {
          $setOnInsert: {
            projectId,
            day,
            sessionHash: visitorHash,
            country,
            locale,
          },
          ...(domain && { $addToSet: { domain } }),
          // The user can be known after the first events of the day
          ...(hasVisitorFields && { $set: visitorFields }),
        },
        upsert: true,
      },
    }));

    await AnalyticsVisitorModel.bulkWrite(visitorOperations, {
      ordered: false,
    });

    // The marker of the tab, left before the user signed in
    if (userHash) {
      await AnalyticsVisitorModel.deleteMany({
        projectId,
        day: { $in: [...visitorDays.keys()] },
        sessionHash: hashSession(context.sessionId),
      });
    }
  }

  // Mirror page views into the short-lived sub-day counters. These expire on
  // their own TTL and only exist so the `1h` / `24h` windows can be answered.
  if (slotViews.size > 0) {
    const slotOperations: AnyBulkWriteOperation<AnalyticsShortTermRollupSchema>[] =
      [...slotViews.values()].map(({ slot, locale, url, views }) => ({
        updateOne: {
          filter: { projectId, slot, locale, url, ...toProfileField(profile) },
          update: {
            $setOnInsert: {
              projectId,
              slot,
              locale,
              url,
              ...toProfileField(profile),
            },
            $inc: { count: views },
          },
          upsert: true,
        },
      }));

    await AnalyticsShortTermRollupModel.bulkWrite(slotOperations, {
      ordered: false,
    });
  }

  // Page-to-page navigations, linked through the session's latest activity —
  // so before this flush's own activity is written below.
  if (context.sessionId) {
    await recordPageTransitions(
      projectId,
      hashSession(context.sessionId),
      sanitizedEvents,
      profile
    );
  }

  // Ordered pages and goals of the visit, read by the funnels (90 days).
  if (context.sessionId) {
    await recordJourney(
      projectId,
      hashSession(context.sessionId),
      sanitizedEvents,
      {
        country: context.country,
        domain,
        locales: context.locales,
        visitor,
      }
    );
  }

  // Per-minute session activity for the `live` view (expires after an hour).
  if (context.sessionId) {
    const liveActivity = collectLiveActivity(sanitizedEvents, Date.now());

    if (liveActivity.length > 0) {
      const sessionHash = hashSession(context.sessionId);
      const { country = 'ZZ', city, latitude, longitude } = context;

      const liveOperations: AnyBulkWriteOperation<AnalyticsLiveActivitySchema>[] =
        liveActivity.map(
          ({ minute, url, locale, views, firstSeenAt, lastSeenAt }) => ({
            updateOne: {
              filter: { projectId, minute, sessionHash, url },
              update: {
                $setOnInsert: {
                  projectId,
                  minute,
                  sessionHash,
                  url,
                  locale,
                  domain,
                  country,
                  city,
                  latitude,
                  longitude,
                },
                ...(hasVisitorFields && { $set: visitorFields }),
                $inc: { views },
                $min: { firstSeenAt: new Date(firstSeenAt) },
                $max: { lastSeenAt: new Date(lastSeenAt) },
              },
              upsert: true,
            },
          })
        );

      await AnalyticsLiveActivityModel.bulkWrite(liveOperations, {
        ordered: false,
      });
    }
  }

  if (operations.length === 0) return;

  await AnalyticsRollupModel.bulkWrite(operations, { ordered: false });
};

/**
 * Aggregated page/locale totals for the overview dashboard.
 *
 * @param projectId - The project to report on.
 * @returns Page views grouped by url + locale, highest first.
 */
export const getOverview = async (
  projectId: Types.ObjectId
): Promise<AnalyticsOverviewRow[]> => {
  const rows = await AnalyticsRollupModel.aggregate<{
    _id: { url: string; locale: string };
    views: number;
  }>([
    { $match: { projectId, ...getVisitorCondition(), type: 'page_view' } },
    {
      $group: {
        _id: { url: '$url', locale: '$locale' },
        views: { $sum: '$count' },
      },
    },
    { $sort: { views: -1 } },
    { $limit: 500 },
  ]);

  return rows.map((row) => ({
    url: row._id.url,
    locale: row._id.locale,
    views: row.views,
  }));
};

/**
 * Aggregated per-content exposure totals — "which content is actually shown".
 *
 * @param projectId - The project to report on.
 * @returns Exposures grouped by dictionary key / key path / locale.
 */
export const getContentStats = async (
  projectId: Types.ObjectId
): Promise<ContentStatRow[]> => {
  const rows = await AnalyticsRollupModel.aggregate<{
    _id: { dictionaryKey: string; keyPath: string; locale: string };
    exposures: number;
  }>([
    {
      $match: { projectId, ...getVisitorCondition(), type: 'content_exposure' },
    },
    {
      $group: {
        _id: {
          dictionaryKey: '$dictionaryKey',
          keyPath: '$keyPath',
          locale: '$locale',
        },
        exposures: { $sum: '$count' },
      },
    },
    { $sort: { exposures: -1 } },
    { $limit: 1000 },
  ]);

  return rows.map((row) => ({
    dictionaryKey: row._id.dictionaryKey,
    keyPath: row._id.keyPath,
    locale: row._id.locale,
    exposures: row.exposures,
  }));
};

/** UTC day string (`YYYY-MM-DD`) offset by a number of days from today. */
const dayOffset = (days: number): string => {
  const date = new Date();
  date.setUTCDate(date.getUTCDate() - days);
  return date.toISOString().slice(0, 10);
};

/** What a report reads: a project, and some of its visitors. */
type AnalyticsScope = { projectId: Types.ObjectId } & VisitorCondition;

/** Values read before they are grouped by attribute. */
const MAX_ATTRIBUTE_ROWS = 5_000;

/** Values listed for each attribute, most users first. */
const MAX_VALUES_PER_ATTRIBUTE = 50;

/** Attributes listed: a project can rename its own over time. */
const MAX_LISTED_ATTRIBUTES = 40;

/** Condition on the date of a visit. */
type VisitWindow =
  | { day: { $gte: string } }
  | { createdAt: { $gte: Date } }
  | { minute: { $gte: string } };

/**
 * Visitors by property of one of their fields, most used property first.
 *
 * @param model - Documents of the visitors.
 * @param field - Field holding the properties.
 * @param scope - The project, and the visitors.
 * @param window - Condition on the date of the visits.
 */
const getUsersByProperty = async (
  model: typeof AnalyticsVisitorModel | typeof AnalyticsLiveActivityModel,
  field: 'session' | 'device',
  scope: AnalyticsScope,
  window: VisitWindow
): Promise<VisitorAttributes> =>
  model.aggregate<VisitorAttributes[number]>([
    { $match: { ...scope, ...window, [field]: { $type: 'object' } } },
    { $set: { attributes: { $objectToArray: `$${field}` } } },
    { $unwind: '$attributes' },
    // One marker per day: a user counts once over the window
    {
      $group: {
        _id: {
          name: '$attributes.k',
          value: '$attributes.v',
          visitor: '$sessionHash',
        },
      },
    },
    {
      $group: {
        _id: { name: '$_id.name', value: '$_id.value' },
        users: { $sum: 1 },
      },
    },
    { $sort: { users: -1, _id: 1 } },
    { $limit: MAX_ATTRIBUTE_ROWS },
    {
      $group: {
        _id: '$_id.name',
        total: { $sum: '$users' },
        rows: {
          $push: { key: '$_id.value', users: '$users', views: { $literal: 0 } },
        },
      },
    },
    { $sort: { total: -1, _id: 1 } },
    { $limit: MAX_LISTED_ATTRIBUTES },
    {
      $project: {
        _id: 0,
        name: '$_id',
        rows: { $slice: ['$rows', MAX_VALUES_PER_ATTRIBUTE] },
      },
    },
  ]);

/** Signed-in users by attribute given to `identify()`, most used first. */
const getUsersByAttribute = (
  scope: AnalyticsScope,
  window: VisitWindow
): Promise<VisitorAttributes> =>
  getUsersByProperty(AnalyticsVisitorModel, 'session', scope, window);

/** Visitors by trait of their device, in the order of {@link DEVICE_TRAITS}. */
const getUsersByDevice = async (
  scope: AnalyticsScope,
  window: VisitWindow,
  model:
    | typeof AnalyticsVisitorModel
    | typeof AnalyticsLiveActivityModel = AnalyticsVisitorModel
): Promise<VisitorDevices> => {
  const traits = await getUsersByProperty(model, 'device', scope, window);

  return DEVICE_TRAITS.flatMap((name) => {
    const rows = traits.find((trait) => trait.name === name)?.rows;

    return rows ? [{ name, rows }] : [];
  });
};

/**
 * Attributes the signed-in users had over the last 90 days, to filter by. Those
 * of the team are listed too: it can be the only one signed in so far.
 *
 * @param projectId - The project.
 */
export const getVisitorAttributes = async (
  projectId: Types.ObjectId
): Promise<VisitorAttributes> =>
  getUsersByAttribute(
    { projectId, ...getVisitorCondition({ team: 'included' }) },
    { day: { $gte: dayOffset(89) } }
  );

/** Domains listed: previews can add many. */
const MAX_LISTED_DOMAINS = 50;

/**
 * Domains visited over the last 90 days, most visitors first, to filter by.
 *
 * @param projectId - The project.
 */
export const getVisitedDomains = async (
  projectId: Types.ObjectId
): Promise<string[]> => {
  const rows = await AnalyticsVisitorModel.aggregate<{ _id: string }>([
    { $match: { projectId, day: { $gte: dayOffset(89) } } },
    { $unwind: '$domain' },
    { $group: { _id: '$domain', visitors: { $sum: 1 } } },
    { $sort: { visitors: -1, _id: 1 } },
    { $limit: MAX_LISTED_DOMAINS },
  ]);

  return rows.map(({ _id }) => _id);
};

/** Whether the counters, which only tell the team and languages apart, can answer. */
const isAnsweredByCounters = (scope: AnalyticsScope): boolean =>
  scope.isSignedIn === undefined && scope.domain === undefined;

/** Counts distinct visitor sessions for a project since a given day (inclusive). */
const countDistinctVisitors = async (
  scope: AnalyticsScope,
  sinceDay: string
): Promise<number> => {
  const [result] = await AnalyticsVisitorModel.aggregate<{ total: number }>([
    { $match: { ...scope, day: { $gte: sinceDay } } },
    { $group: { _id: '$sessionHash' } },
    { $count: 'total' },
  ]);
  return result?.total ?? 0;
};

/**
 * Maximum rows returned per breakdown. Locales and countries are naturally
 * bounded, but the page dimension is not — a site with dynamic routes can hold
 * thousands of distinct paths, and only the head of that list is readable.
 */
const MAX_BREAKDOWN_ROWS = 250;

/**
 * Merges per-key visitor and view counts into one ranked breakdown.
 *
 * A key missing from either side counts as zero, and empty keys are dropped —
 * an event that carried no locale or no url is not a bucket anyone can act on.
 *
 * @param usersByKey - Distinct visitors per key.
 * @param viewsByKey - Page views per key.
 * @param metric - Which count ranks the rows; the other breaks ties.
 * @returns The ranked rows, capped to {@link MAX_BREAKDOWN_ROWS}.
 */
export const buildBreakdownRows = (
  usersByKey: Map<string, number>,
  viewsByKey: Map<string, number>,
  metric: 'users' | 'views' = 'views'
): AudienceBreakdownRow[] =>
  [...new Set([...usersByKey.keys(), ...viewsByKey.keys()])]
    .filter((key) => Boolean(key))
    .map((key) => ({
      key,
      users: usersByKey.get(key) ?? 0,
      views: viewsByKey.get(key) ?? 0,
    }))
    .sort((rowA, rowB) =>
      metric === 'users'
        ? rowB.users - rowA.users || rowB.views - rowA.views
        : rowB.views - rowA.views || rowB.users - rowA.users
    )
    .slice(0, MAX_BREAKDOWN_ROWS);

/** Size of a report window, and of the points of its series. */
type RangeDefinition = { hours: number; granularity: AudienceGranularity };

/** Ranges of a fixed size: `all` depends on the first day with data. */
type FixedAudienceRange = Exclude<AudienceRange, 'all'>;

/** Window size and series bucketing for every fixed audience range. */
const RANGE_DEFINITIONS: Record<FixedAudienceRange, RangeDefinition> = {
  live: { hours: LIVE_WINDOW_MINUTES / 60, granularity: 'minute' },
  '1h': { hours: 1, granularity: 'minute' },
  '24h': { hours: 24, granularity: 'hour' },
  '7d': { hours: 7 * 24, granularity: 'day' },
  '30d': { hours: 30 * 24, granularity: 'day' },
  '90d': { hours: 90 * 24, granularity: 'day' },
  '6mo': { hours: 183 * 24, granularity: 'week' },
  '1y': { hours: 365 * 24, granularity: 'week' },
  '3y': { hours: 1095 * 24, granularity: 'month' },
};

/** The window used when none is requested. */
export const DEFAULT_AUDIENCE_RANGE: AudienceRange = '30d';

/** Narrows an untrusted string to a supported audience range. */
export const isAudienceRange = (value: string): value is AudienceRange =>
  value === 'all' || Object.hasOwn(RANGE_DEFINITIONS, value);

/** Shortest `all` window, so that a new project still has a readable chart. */
const MIN_ALL_TIME_DAYS = 7;

/**
 * Window of the `all` range: every day since the first one with data, today
 * included, with the same bucket size as the fixed range of that length.
 *
 * @param dataSince - First day with data (`YYYY-MM-DD`), `null` without any.
 * @param now - Report time (epoch ms).
 */
export const getAllTimeDefinition = (
  dataSince: string | null,
  now: number = Date.now()
): RangeDefinition => {
  const dayMs = 24 * 60 * 60 * 1000;
  const collectedDays = dataSince
    ? Math.floor((now - Date.parse(`${dataSince}T00:00:00Z`)) / dayMs) + 1
    : 0;
  const days = Math.max(MIN_ALL_TIME_DAYS, collectedDays);
  const hours = days * 24;

  if (hours <= RANGE_DEFINITIONS['90d'].hours) {
    return { hours, granularity: 'day' };
  }

  return {
    hours,
    granularity: hours <= RANGE_DEFINITIONS['1y'].hours ? 'week' : 'month',
  };
};

/**
 * Maps a legacy `?days=` window onto the closest supported range, so clients
 * predating the named ranges keep working.
 *
 * @param days - The requested window in days.
 * @returns The narrowest range that covers at least `days`.
 */
export const audienceRangeFromDays = (days: number): AudienceRange => {
  const dayRanges: FixedAudienceRange[] = [
    '7d',
    '30d',
    '90d',
    '6mo',
    '1y',
    '3y',
  ];
  const requestedHours = Math.max(1, days) * 24;

  return (
    dayRanges.find(
      (range) => RANGE_DEFINITIONS[range].hours >= requestedHours
    ) ?? '3y'
  );
};

/** UTC date of the Monday starting the ISO week that contains `day`. */
const startOfIsoWeek = (day: string): string => {
  const date = new Date(`${day}T00:00:00Z`);
  // getUTCDay() is Sunday-based; shift so Monday is 0.
  const weekdayIndex = (date.getUTCDay() + 6) % 7;
  date.setUTCDate(date.getUTCDate() - weekdayIndex);
  return date.toISOString().slice(0, 10);
};

/**
 * Collapses a daily series into wider buckets so long windows stay plottable —
 * a three-year window is 1095 daily points, which is neither useful on a chart
 * nor cheap to transfer.
 *
 * Users are summed across the days in a bucket, so a weekly point counts
 * visitor-days rather than distinct weekly visitors. The headline
 * `usersInRange` remains a true distinct count.
 *
 * @param daily - The daily points, oldest first.
 * @param granularity - Target bucket size.
 * @returns The bucketed series, oldest first.
 */
export const bucketDailySeries = (
  daily: AudienceSeriesPoint[],
  granularity: AudienceGranularity
): AudienceSeriesPoint[] => {
  if (granularity === 'day') return daily;

  // Insertion order is preserved and `daily` is oldest-first, so the resulting
  // buckets come out in chronological order without a re-sort.
  const buckets = new Map<string, AudienceSeriesPoint>();

  for (const point of daily) {
    const key =
      granularity === 'month'
        ? `${point.bucket.slice(0, 7)}-01`
        : startOfIsoWeek(point.bucket);

    const bucket = buckets.get(key);

    if (bucket) {
      bucket.users += point.users;
      bucket.views += point.views;
    } else {
      buckets.set(key, {
        bucket: key,
        users: point.users,
        views: point.views,
      });
    }
  }

  return [...buckets.values()];
};

/**
 * Picks the points of a day-by-day chart: the complete days only, since the
 * running UTC day is still being collected and always reads as a fall to zero.
 * It is kept when no earlier day has visitors, so a project's first day of
 * data stays visible.
 *
 * @param daily - One day more than the window, oldest first, ending today.
 * @returns The window's points, always one fewer than `daily`.
 */
export const selectCompleteDays = (
  daily: AudienceSeriesPoint[]
): AudienceSeriesPoint[] => {
  const completeDays = daily.slice(0, -1);

  return completeDays.some((point) => point.users > 0)
    ? completeDays
    : daily.slice(1);
};

/** Page views since a 5-minute slot, from the short-term counters. */
const getSlotViews = async (
  scope: AnalyticsScope,
  startSlot: string
): Promise<WindowViews> => {
  const match = { ...scope, slot: { $gte: startSlot } };
  const [byBucket, byLocale, byPage] = await Promise.all([
    AnalyticsShortTermRollupModel.aggregate<ViewRow>([
      { $match: match },
      { $group: { _id: '$slot', views: { $sum: '$count' } } },
    ]),
    AnalyticsShortTermRollupModel.aggregate<ViewRow>([
      { $match: match },
      { $group: { _id: '$locale', views: { $sum: '$count' } } },
    ]),
    AnalyticsShortTermRollupModel.aggregate<ViewRow>([
      { $match: match },
      { $group: { _id: '$url', views: { $sum: '$count' } } },
      { $sort: { views: -1 } },
      { $limit: MAX_BREAKDOWN_ROWS },
    ]),
  ]);

  return { byBucket, byLocale, byPage };
};

/**
 * Page views since a day, from the daily counters.
 *
 * @param scope - The project, and the visitors.
 * @param sinceDay - First day of the breakdowns.
 * @param seriesSinceDay - First day of the series.
 */
const getDayViews = async (
  scope: AnalyticsScope,
  sinceDay: string,
  seriesSinceDay: string
): Promise<WindowViews> => {
  const seriesMatch = {
    ...scope,
    type: 'page_view',
    day: { $gte: seriesSinceDay },
  };
  const match = { ...seriesMatch, day: { $gte: sinceDay } };
  const [byBucket, byLocale, byPage] = await Promise.all([
    AnalyticsRollupModel.aggregate<ViewRow>([
      { $match: seriesMatch },
      { $group: { _id: '$day', views: { $sum: '$count' } } },
    ]),
    AnalyticsRollupModel.aggregate<ViewRow>([
      { $match: match },
      { $group: { _id: '$locale', views: { $sum: '$count' } } },
    ]),
    AnalyticsRollupModel.aggregate<ViewRow>([
      { $match: match },
      { $group: { _id: '$url', views: { $sum: '$count' } } },
      { $sort: { views: -1 } },
      { $limit: MAX_BREAKDOWN_ROWS },
    ]),
  ]);

  return { byBucket, byLocale, byPage };
};

/** Same as {@link getDayViews}, from the visits. */
const getVisitDayViews = async (
  scope: AnalyticsScope,
  sinceDay: string,
  seriesSinceDay: string
): Promise<WindowViews> => {
  const seriesSince = new Date(`${seriesSinceDay}T00:00:00.000Z`);

  return countVisitViews(
    readVisits(scope, seriesSince),
    new Date(`${sinceDay}T00:00:00.000Z`),
    (date) => date.toISOString().slice(0, 10),
    MAX_BREAKDOWN_ROWS,
    seriesSince
  );
};

/**
 * Audience report for a sub-day window (`1h`, `24h`), read from the short-term
 * page-view counters (which carry the page dimension) and the anonymous
 * visitor markers.
 *
 * Visitors are attributed by first sight (`createdAt`), so a bucket counts
 * visitors that *arrived* in it rather than every session still active — the
 * markers carry no heartbeat to derive the latter from.
 */
const getSubDayAudience = async (
  scope: AnalyticsScope,
  range: AudienceRange,
  granularity: AudienceGranularity,
  hours: number
): Promise<
  Omit<AudienceStats, 'usersToday' | 'usersLast7Days' | 'dataSince'>
> => {
  const bucketMinutes = granularity === 'minute' ? SHORT_TERM_SLOT_MINUTES : 60;
  const bucketMs = bucketMinutes * 60 * 1000;

  // Align the window to bucket boundaries so points stay stable between polls,
  // and extend it to the end of the running bucket so live data is included.
  const endMs = Math.ceil(Date.now() / bucketMs) * bucketMs;
  const startMs = endMs - hours * 60 * 60 * 1000;
  const startDate = new Date(startMs);
  const startSlot = toSlot(startMs);

  /**
   * Groups the visitor markers inside the window by a `$group` key expression.
   *
   * @typeParam TKey - Type the key expression evaluates to.
   */
  const groupVisitorsBy = <TKey>(expression: unknown) =>
    AnalyticsVisitorModel.aggregate<{ _id: TKey; users: number }>([
      { $match: { ...scope, createdAt: { $gte: startDate } } },
      { $group: { _id: expression, users: { $sum: 1 } } },
    ]);

  const [
    distinctVisitors,
    visitorsByBucket,
    { byBucket: viewsBySlot, byLocale: viewsByLocale, byPage: viewsByPage },
    visitorsByLocale,
    visitorsByCountry,
    byAttribute,
    byDevice,
  ] = await Promise.all([
    AnalyticsVisitorModel.aggregate<{ total: number }>([
      { $match: { ...scope, createdAt: { $gte: startDate } } },
      { $group: { _id: '$sessionHash' } },
      { $count: 'total' },
    ]),
    groupVisitorsBy<number>({
      $subtract: [
        { $toLong: '$createdAt' },
        { $mod: [{ $toLong: '$createdAt' }, bucketMs] },
      ],
    }),
    isAnsweredByCounters(scope)
      ? getSlotViews(scope, startSlot)
      : countVisitViews(
          readVisits(scope, startDate),
          startDate,
          (date) => toSlot(date.getTime()),
          MAX_BREAKDOWN_ROWS
        ),
    groupVisitorsBy<string>('$locale'),
    groupVisitorsBy<string>('$country'),
    getUsersByAttribute(scope, { createdAt: { $gte: startDate } }),
    getUsersByDevice(scope, { createdAt: { $gte: startDate } }),
  ]);

  const usersByBucketStart = new Map(
    visitorsByBucket.map((row) => [row._id, row.users])
  );
  // Short-term counters are stored per 5-minute slot; an hourly bucket sums the
  // twelve slots that fall inside it.
  const viewsByBucketStart = new Map<number, number>();
  for (const row of viewsBySlot) {
    const slotMs = new Date(`${row._id}:00.000Z`).getTime();
    if (!Number.isFinite(slotMs) || slotMs < startMs) continue;
    const bucketStart = Math.floor(slotMs / bucketMs) * bucketMs;
    viewsByBucketStart.set(
      bucketStart,
      (viewsByBucketStart.get(bucketStart) ?? 0) + row.views
    );
  }

  const series: AudienceSeriesPoint[] = [];
  for (
    let bucketStart = startMs;
    bucketStart < endMs;
    bucketStart += bucketMs
  ) {
    series.push({
      bucket: new Date(bucketStart).toISOString().slice(0, 16),
      users: usersByBucketStart.get(bucketStart) ?? 0,
      views: viewsByBucketStart.get(bucketStart) ?? 0,
    });
  }

  const byLocale = buildBreakdownRows(
    new Map(visitorsByLocale.map((row) => [row._id, row.users])),
    new Map(viewsByLocale.map((row) => [row._id, row.views]))
  );

  const byCountry = buildBreakdownRows(
    new Map(visitorsByCountry.map((row) => [row._id || 'ZZ', row.users])),
    new Map(),
    'users'
  );

  const byPage = buildBreakdownRows(
    new Map(),
    new Map(viewsByPage.map((row) => [row._id, row.views]))
  );

  return {
    usersInRange: distinctVisitors[0]?.total ?? 0,
    viewsInRange: series.reduce((sum, point) => sum + point.views, 0),
    range,
    rangeHours: hours,
    granularity,
    series,
    byLocale,
    byCountry,
    byPage,
    byAttribute,
    byDevice,
  };
};

/**
 * Audience report for a window of a day or more, read from the permanent daily
 * rollups and visitor markers. The daily series is collapsed to weekly or
 * monthly points for the longer windows; a day-by-day series stops at the last
 * complete day, while the totals include the running one.
 */
const getDailyAudience = async (
  scope: AnalyticsScope,
  range: AudienceRange,
  granularity: AudienceGranularity,
  hours: number
): Promise<
  Omit<AudienceStats, 'usersToday' | 'usersLast7Days' | 'dataSince'>
> => {
  const days = hours / 24;
  const sinceDay = dayOffset(days - 1);
  // One more day is read for the series, to replace the running one
  const seriesSinceDay = dayOffset(days);

  const [
    usersInRange,
    visitorsByDay,
    visitorsByLocale,
    { byBucket: viewsByDay, byLocale: viewsByLocale, byPage: viewsByPage },
    visitorsByCountry,
    byAttribute,
    byDevice,
  ] = await Promise.all([
    countDistinctVisitors(scope, sinceDay),
    AnalyticsVisitorModel.aggregate<{ _id: string; users: number }>([
      { $match: { ...scope, day: { $gte: seriesSinceDay } } },
      { $group: { _id: '$day', users: { $sum: 1 } } },
    ]),
    AnalyticsVisitorModel.aggregate<{ _id: string; users: number }>([
      { $match: { ...scope, day: { $gte: sinceDay } } },
      { $group: { _id: '$locale', users: { $sum: 1 } } },
    ]),
    isAnsweredByCounters(scope)
      ? getDayViews(scope, sinceDay, seriesSinceDay)
      : getVisitDayViews(scope, sinceDay, seriesSinceDay),
    AnalyticsVisitorModel.aggregate<{ _id: string; users: number }>([
      { $match: { ...scope, day: { $gte: sinceDay } } },
      { $group: { _id: '$country', users: { $sum: 1 } } },
    ]),
    getUsersByAttribute(scope, { day: { $gte: sinceDay } }),
    getUsersByDevice(scope, { day: { $gte: sinceDay } }),
  ]);

  // Build the continuous daily series (fill gaps with zeros).
  const usersByDay = new Map(visitorsByDay.map((row) => [row._id, row.users]));
  const viewsByDayMap = new Map(viewsByDay.map((row) => [row._id, row.views]));
  const daily: AudienceSeriesPoint[] = [];
  for (let offset = days; offset >= 0; offset--) {
    const day = dayOffset(offset);
    daily.push({
      bucket: day,
      users: usersByDay.get(day) ?? 0,
      views: viewsByDayMap.get(day) ?? 0,
    });
  }

  const daysInRange = daily.slice(1);

  // Merge locale users + views into a single ranked breakdown.
  const byLocale = buildBreakdownRows(
    new Map(visitorsByLocale.map((row) => [row._id, row.users])),
    new Map(viewsByLocale.map((row) => [row._id, row.views]))
  );

  const byCountry = buildBreakdownRows(
    new Map(visitorsByCountry.map((row) => [row._id || 'ZZ', row.users])),
    new Map(),
    'users'
  );

  // Visitor markers carry no url, so pages are ranked on views alone.
  const byPage = buildBreakdownRows(
    new Map(),
    new Map(viewsByPage.map((row) => [row._id, row.views]))
  );

  return {
    usersInRange,
    viewsInRange: daysInRange.reduce((sum, point) => sum + point.views, 0),
    range,
    rangeHours: hours,
    granularity,
    series:
      granularity === 'day'
        ? selectCompleteDays(daily)
        : bucketDailySeries(daysInRange, granularity),
    byLocale,
    byCountry,
    byPage,
    byAttribute,
    byDevice,
  };
};

/**
 * Lays per-minute activity onto a continuous `live` series, filling quiet
 * minutes with zeros so the chart keeps a steady time axis.
 *
 * @param activityByMinute - Distinct sessions and views per UTC minute.
 * @param now - Report time (epoch ms); its running minute is the last point.
 * @returns {@link LIVE_WINDOW_MINUTES} points, oldest first.
 */
export const buildLiveSeries = (
  activityByMinute: Map<string, { users: number; views: number }>,
  now: number
): AudienceSeriesPoint[] => {
  const currentMinuteStart = Math.floor(now / MINUTE_MS) * MINUTE_MS;

  return Array.from({ length: LIVE_WINDOW_MINUTES }, (_, index) => {
    const minute = toMinute(
      currentMinuteStart - (LIVE_WINDOW_MINUTES - 1 - index) * MINUTE_MS
    );
    const activity = activityByMinute.get(minute);

    return {
      bucket: minute,
      users: activity?.users ?? 0,
      views: activity?.views ?? 0,
    };
  });
};

/** Distinct sessions and views grouped under one key, from `$facet`. */
type LiveGroupRow = { _id: string; users: number; views: number };

/** Most visitors placed on the live map, most recently active first. */
const MAX_LIVE_VISITORS = 500;

/** Hex length of the public visitor id (prefix of the session hash). */
const VISITOR_ID_LENGTH = 16;

/** Public, non-reversible visitor id for a hashed session. */
const toVisitorId = (sessionHash: string): string =>
  sessionHash.slice(0, VISITOR_ID_LENGTH);

/**
 * Keeps a visitor's coordinates only when both are numbers. `$last` over a
 * missing field yields `null`, which the map would otherwise place at 0°,0°.
 */
export const toMapCoordinates = (
  latitude: unknown,
  longitude: unknown
): Pick<LiveVisitor, 'latitude' | 'longitude'> =>
  typeof latitude === 'number' && typeof longitude === 'number'
    ? { latitude, longitude }
    : { latitude: undefined, longitude: undefined };

/** Distinct minutes, oldest first (`YYYY-MM-DDTHH:mm` sorts as text). */
export const toActiveMinutes = (minutes: string[]): string[] =>
  [...new Set(minutes)].sort();

/** One session's activity aggregated over the live window, from `$facet`. */
type LiveVisitorRow = Omit<LiveVisitor, 'visitorId'> & { _id: string };

/** First live window minute (`YYYY-MM-DDTHH:mm`) for a report at `now`. */
const getLiveWindowStartMinute = (now: number): string =>
  toMinute(
    Math.floor(now / MINUTE_MS) * MINUTE_MS -
      (LIVE_WINDOW_MINUTES - 1) * MINUTE_MS
  );

/** Activity fields read back to rebuild a visitor's journey. */
type LiveActivityRow = Pick<
  AnalyticsLiveActivity,
  | 'minute'
  | 'url'
  | 'locale'
  | 'country'
  | 'city'
  | 'latitude'
  | 'longitude'
  | 'views'
  | 'firstSeenAt'
  | 'lastSeenAt'
>;

/**
 * Turns a session's per-minute activity into its page journey: rows are
 * ordered by arrival time and consecutive rows on the same page (the same page
 * spanning several minutes) collapse into one step.
 *
 * @param rows - The session's activity rows, in any order.
 * @returns The journey, oldest step first.
 */
export const buildVisitorFlowSteps = (
  rows: LiveActivityRow[]
): LiveVisitorFlowStep[] => {
  const steps: LiveVisitorFlowStep[] = [];
  const orderedRows = [...rows].sort(
    (rowA, rowB) => rowA.firstSeenAt.getTime() - rowB.firstSeenAt.getTime()
  );

  for (const row of orderedRows) {
    const previousStep = steps.at(-1);

    if (previousStep?.url === row.url) {
      previousStep.views += row.views;
      if (row.lastSeenAt > previousStep.lastSeenAt) {
        previousStep.lastSeenAt = row.lastSeenAt;
      }
      continue;
    }

    steps.push({
      url: row.url,
      locale: row.locale,
      firstSeenAt: row.firstSeenAt,
      lastSeenAt: row.lastSeenAt,
      views: row.views,
    });
  }

  return steps;
};

/**
 * Journey of one visitor over the `live` window.
 *
 * @param projectId - The project the visitor belongs to.
 * @param visitorId - The public visitor id from the live report.
 * @returns The visitor and its steps; `visitor` is `null` once it went quiet.
 */
export const getLiveVisitorFlow = async (
  projectId: Types.ObjectId,
  visitorId: string
): Promise<LiveVisitorFlow> => {
  // The route validates the id as 16 hex characters, so it is regex-safe.
  const rows = await AnalyticsLiveActivityModel.find(
    {
      projectId,
      minute: { $gte: getLiveWindowStartMinute(Date.now()) },
      sessionHash: { $regex: `^${visitorId}` },
    },
    {
      minute: 1,
      url: 1,
      locale: 1,
      country: 1,
      city: 1,
      latitude: 1,
      longitude: 1,
      views: 1,
      firstSeenAt: 1,
      lastSeenAt: 1,
    }
  ).lean<LiveActivityRow[]>();

  const steps = buildVisitorFlowSteps(rows);
  const firstStep = steps[0];
  const lastStep = steps.at(-1);

  if (!firstStep || !lastStep) return { visitor: null, steps: [] };

  const latestRow = rows.reduce((latest, row) =>
    row.lastSeenAt > latest.lastSeenAt ? row : latest
  );

  return {
    visitor: {
      visitorId,
      country: latestRow.country || 'ZZ',
      city: latestRow.city,
      ...toMapCoordinates(latestRow.latitude, latestRow.longitude),
      locale: latestRow.locale,
      currentUrl: latestRow.url,
      pageCount: new Set(steps.map((step) => step.url)).size,
      views: steps.reduce((sum, step) => sum + step.views, 0),
      firstSeenAt: firstStep.firstSeenAt,
      lastSeenAt: latestRow.lastSeenAt,
      activeMinutes: toActiveMinutes(rows.map((row) => row.minute)),
    },
    steps,
  };
};

/**
 * Audience report for the `live` window: sessions active during the last
 * {@link LIVE_WINDOW_MINUTES} minutes, per minute, page, locale and country.
 * Reads the per-minute activity documents, so a session counts in every minute
 * it sent an event, not only the one it arrived in.
 */
const getLiveAudience = async (
  scope: AnalyticsScope
): Promise<
  Omit<AudienceStats, 'usersToday' | 'usersLast7Days' | 'dataSince'>
> => {
  const now = Date.now();
  const startMinute = getLiveWindowStartMinute(now);

  /** Groups the window by `key`, counting distinct sessions and summing views. */
  const groupBy = (key: string) => [
    {
      $group: {
        _id: { key, session: '$sessionHash' },
        views: { $sum: '$views' },
      },
    },
    {
      $group: {
        _id: '$_id.key',
        users: { $sum: 1 },
        views: { $sum: '$views' },
      },
    },
  ];

  const [[facets], byDevice] = await Promise.all([
    AnalyticsLiveActivityModel.aggregate<{
      total: { users: number; views: number }[];
      byMinute: LiveGroupRow[];
      byPage: LiveGroupRow[];
      byLocale: LiveGroupRow[];
      byCountry: LiveGroupRow[];
      visitors: LiveVisitorRow[];
    }>([
      { $match: { ...scope, minute: { $gte: startMinute } } },
      {
        $facet: {
          total: [
            { $group: { _id: '$sessionHash', views: { $sum: '$views' } } },
            {
              $group: {
                _id: null,
                users: { $sum: 1 },
                views: { $sum: '$views' },
              },
            },
          ],
          byMinute: groupBy('$minute'),
          byPage: groupBy('$url'),
          byLocale: groupBy('$locale'),
          byCountry: groupBy('$country'),
          visitors: [
            // Oldest first, so `$last` picks each session's latest page / place.
            { $sort: { lastSeenAt: 1 } },
            {
              $group: {
                _id: '$sessionHash',
                country: { $last: '$country' },
                city: { $last: '$city' },
                latitude: { $last: '$latitude' },
                longitude: { $last: '$longitude' },
                locale: { $last: '$locale' },
                currentUrl: { $last: '$url' },
                pages: { $addToSet: '$url' },
                activeMinutes: { $addToSet: '$minute' },
                views: { $sum: '$views' },
                firstSeenAt: { $min: '$firstSeenAt' },
                lastSeenAt: { $max: '$lastSeenAt' },
              },
            },
            { $sort: { lastSeenAt: -1 } },
            { $limit: MAX_LIVE_VISITORS },
            { $set: { pageCount: { $size: '$pages' } } },
            { $unset: 'pages' },
          ],
        },
      },
    ]),
    getUsersByDevice(
      scope,
      { minute: { $gte: startMinute } },
      AnalyticsLiveActivityModel
    ),
  ]);

  const toUsers = (rows: LiveGroupRow[] = []) =>
    new Map(rows.map((row) => [row._id || '', row.users]));
  const toViews = (rows: LiveGroupRow[] = []) =>
    new Map(rows.map((row) => [row._id || '', row.views]));

  return {
    usersInRange: facets?.total[0]?.users ?? 0,
    viewsInRange: facets?.total[0]?.views ?? 0,
    range: 'live',
    rangeHours: RANGE_DEFINITIONS.live.hours,
    granularity: 'minute',
    series: buildLiveSeries(
      new Map(
        (facets?.byMinute ?? []).map((row) => [
          row._id,
          { users: row.users, views: row.views },
        ])
      ),
      now
    ),
    byLocale: buildBreakdownRows(
      toUsers(facets?.byLocale),
      toViews(facets?.byLocale),
      'users'
    ),
    byCountry: buildBreakdownRows(
      new Map(
        (facets?.byCountry ?? []).map((row) => [row._id || 'ZZ', row.users])
      ),
      new Map(),
      'users'
    ),
    byPage: buildBreakdownRows(
      toUsers(facets?.byPage),
      toViews(facets?.byPage),
      'users'
    ),
    byDevice,
    liveVisitors: (facets?.visitors ?? []).map(
      ({
        _id: sessionHash,
        country,
        latitude,
        longitude,
        activeMinutes,
        ...visitor
      }) => ({
        ...visitor,
        activeMinutes: toActiveMinutes(activeMinutes),
        ...toMapCoordinates(latitude, longitude),
        visitorId: toVisitorId(sessionHash),
        country: country || 'ZZ',
      })
    ),
  };
};

/** Steps shown after the starting page in the user flow. */
export const PAGE_FLOW_STEP_COUNT = 3;

/** Pages kept per flow step; the rest merge into an "other pages" node. */
export const PAGE_FLOW_MAX_PAGES_PER_STEP = 5;

/** Reads the flow inputs for a set of pages over the report window. */
export type PageFlowLoaders = {
  /** Page views per url. */
  loadViews: (urls: string[]) => Promise<Map<string, number>>;
  /** Navigations leaving the given urls. */
  loadTransitions: (
    urls: string[]
  ) => Promise<{ fromUrl: string; toUrl: string; count: number }[]>;
};

/** Rounds a flow value to two decimals — values are averages, not counts. */
const roundFlowValue = (value: number): number => Math.round(value * 100) / 100;

/**
 * Builds the averaged navigation flow from `startUrl`, one step at a time:
 * the traffic of each page is spread over its next pages in proportion to the
 * navigations recorded from it (a first-order Markov chain over the daily
 * transitions), and what is not navigated onward left the site from that page.
 * Each step keeps its top pages; the rest merges into a `url: null` node,
 * which is not followed further.
 *
 * A page's traffic base is its page views, or its outgoing navigations when
 * those are higher (they can be, around day boundaries and late flushes).
 *
 * @param startUrl - The starting page, or {@link PAGE_FLOW_ENTRANCE}.
 * @param loaders - Reads views and transitions over the report window.
 * @returns The steps and the links between consecutive steps.
 */
export const buildPageFlow = async (
  startUrl: string,
  loaders: PageFlowLoaders,
  stepCount = PAGE_FLOW_STEP_COUNT,
  maxPagesPerStep = PAGE_FLOW_MAX_PAGES_PER_STEP
): Promise<Pick<PageFlow, 'steps' | 'links'>> => {
  const steps: PageFlowNode[][] = [];
  const links: PageFlowLink[] = [];
  // Traffic of the followed pages of the current step, by url.
  let currentFlow = new Map<string, number>([[startUrl, 0]]);

  for (let step = 0; step <= stepCount; step++) {
    const urls = [...currentFlow.keys()];
    const [viewsByUrl, transitions] = await Promise.all([
      loaders.loadViews(urls),
      loaders.loadTransitions(urls),
    ]);

    const outgoingByUrl = new Map<string, number>();
    for (const transition of transitions) {
      outgoingByUrl.set(
        transition.fromUrl,
        (outgoingByUrl.get(transition.fromUrl) ?? 0) + transition.count
      );
    }

    const getBase = (url: string): number =>
      Math.max(viewsByUrl.get(url) ?? 0, outgoingByUrl.get(url) ?? 0);

    if (step === 0) {
      const startValue = getBase(startUrl);
      steps.push([{ url: startUrl, value: startValue, exits: null }]);
      if (startValue === 0) break;
      currentFlow = new Map([[startUrl, startValue]]);
    }

    // Exits of the followed pages of this step.
    for (const node of steps[step]) {
      if (node.url === null || !currentFlow.has(node.url)) continue;

      const base = getBase(node.url);
      const onwardShare =
        base > 0 ? (outgoingByUrl.get(node.url) ?? 0) / base : 0;
      node.exits =
        node.url === PAGE_FLOW_ENTRANCE
          ? null
          : roundFlowValue(node.value * (1 - onwardShare));
    }

    if (step === stepCount) break;

    // Spread each page's traffic over its next pages.
    const nextFlow = new Map<string, number>();
    const rawLinks = new Map<
      string,
      { fromUrl: string; toUrl: string; value: number }
    >();

    for (const transition of transitions) {
      const sourceFlow = currentFlow.get(transition.fromUrl);
      const base = getBase(transition.fromUrl);

      if (!sourceFlow || base === 0) continue;

      const value = (sourceFlow * transition.count) / base;
      nextFlow.set(
        transition.toUrl,
        (nextFlow.get(transition.toUrl) ?? 0) + value
      );

      const linkKey = buildDedupKey([transition.fromUrl, transition.toUrl]);
      const link = rawLinks.get(linkKey);
      if (link) {
        link.value += value;
      } else {
        rawLinks.set(linkKey, { ...transition, value });
      }
    }

    if (nextFlow.size === 0) break;

    const rankedPages = [...nextFlow].sort(
      ([, valueA], [, valueB]) => valueB - valueA
    );
    const keptPages = new Map(rankedPages.slice(0, maxPagesPerStep));
    const otherValue = rankedPages
      .slice(maxPagesPerStep)
      .reduce((sum, [, value]) => sum + value, 0);

    const nodes: PageFlowNode[] = [...keptPages].map(([url, value]) => ({
      url,
      value: roundFlowValue(value),
      exits: null,
    }));
    if (otherValue > 0) {
      nodes.push({ url: null, value: roundFlowValue(otherValue), exits: null });
    }
    steps.push(nodes);

    // Links into dropped pages merge into the "other pages" node.
    const mergedLinks = new Map<string, PageFlowLink>();
    for (const { fromUrl, toUrl, value } of rawLinks.values()) {
      const targetUrl = keptPages.has(toUrl) ? toUrl : null;
      const linkKey = buildDedupKey([fromUrl, targetUrl ?? undefined]);
      const link = mergedLinks.get(linkKey);

      if (link) {
        link.value += value;
      } else {
        mergedLinks.set(linkKey, {
          fromStep: step,
          fromUrl,
          toUrl: targetUrl,
          value,
        });
      }
    }
    for (const link of mergedLinks.values()) {
      links.push({ ...link, value: roundFlowValue(link.value) });
    }

    currentFlow = keptPages;
  }

  return { steps, links };
};

/**
 * Averaged user flow from a starting page over a range. Navigations are
 * stored per day, so sub-day ranges (`live`, `1h`, `24h`) read the days they
 * overlap.
 *
 * @param projectId - The project to report on.
 * @param range - The rolling window.
 * @param startUrl - The starting page, or {@link PAGE_FLOW_ENTRANCE}.
 * @param visitors - Visitors to keep, everyone but the team by default.
 */
export const getPageFlow = async (
  projectId: Types.ObjectId,
  range: AudienceRange,
  startUrl: string,
  visitors?: VisitorFilter
): Promise<PageFlow> => {
  const scope: AnalyticsScope = { projectId, ...getVisitorCondition(visitors) };
  const { hours } =
    range === 'all'
      ? getAllTimeDefinition(await getFirstDataDay(projectId))
      : RANGE_DEFINITIONS[range];
  const dayCount = Math.ceil(hours / 24);
  const startDay = dayOffset(Math.max(0, dayCount - 1));

  // The counters of the navigations have no language
  if (scope.locale || !isAnsweredByCounters(scope)) {
    // Visits hold their pages without the locale prefix
    const startPage = normalizePagePath(startUrl, visitors?.locales ?? []);
    const since = new Date(`${startDay}T00:00:00.000Z`);
    const { views, transitions } = await countVisitNavigations(
      readVisits(scope, since),
      since
    );

    return {
      startUrl,
      range,
      ...(await buildPageFlow(startPage, {
        loadViews: async (urls) =>
          new Map(urls.map((url) => [url, views.get(url) ?? 0])),
        loadTransitions: async (urls) =>
          urls.flatMap((fromUrl) =>
            [...(transitions.get(fromUrl) ?? [])].map(([toUrl, count]) => ({
              fromUrl,
              toUrl,
              count,
            }))
          ),
      })),
    };
  }

  const { steps, links } = await buildPageFlow(startUrl, {
    loadViews: async (urls) => {
      const rows = await AnalyticsRollupModel.aggregate<{
        _id: string;
        views: number;
      }>([
        {
          $match: {
            ...scope,
            type: 'page_view',
            day: { $gte: startDay },
            url: { $in: urls },
          },
        },
        { $group: { _id: '$url', views: { $sum: '$count' } } },
      ]);
      return new Map(rows.map((row) => [row._id, row.views]));
    },
    loadTransitions: async (urls) =>
      AnalyticsPageTransitionModel.aggregate<{
        fromUrl: string;
        toUrl: string;
        count: number;
      }>([
        {
          $match: {
            ...scope,
            fromUrl: { $in: urls },
            day: { $gte: startDay },
          },
        },
        {
          $group: {
            _id: { fromUrl: '$fromUrl', toUrl: '$toUrl' },
            count: { $sum: '$count' },
          },
        },
        {
          $project: {
            _id: 0,
            fromUrl: '$_id.fromUrl',
            toUrl: '$_id.toUrl',
            count: 1,
          },
        },
      ]),
  });

  return { startUrl, range, steps, links };
};

/**
 * First UTC day (`YYYY-MM-DD`) with a daily rollup for the project, `null`
 * when no data was ever collected. Rollups are permanent, unlike visitors.
 */
export const getFirstDataDay = async (
  projectId: Types.ObjectId
): Promise<string | null> => {
  const firstRollup = await AnalyticsRollupModel.findOne(
    { projectId },
    { day: 1 }
  )
    .sort({ day: 1 })
    .lean<{ day: string }>();

  return firstRollup?.day ?? null;
};

/**
 * Last time a page view was stored for the project, `null` when none ever was.
 *
 * @param projectId - The project to read.
 */
export const getLastEventDate = async (
  projectId: Types.ObjectId
): Promise<Date | null> => {
  // The latest day comes from an index, so only its counters are sorted
  const latestDay = await AnalyticsRollupModel.findOne(
    { projectId, type: 'page_view' },
    { day: 1 }
  )
    .sort({ day: -1 })
    .lean<{ day: string }>();

  if (!latestDay) return null;

  const latestRollup = await AnalyticsRollupModel.findOne(
    { projectId, type: 'page_view', day: latestDay.day },
    { updatedAt: 1 }
  )
    .sort({ updatedAt: -1 })
    .lean<{ updatedAt: Date }>();

  return latestRollup?.updatedAt ?? null;
};

/**
 * Builds the audience report for a project over a rolling window: distinct
 * visitors today / 7d / window, page views, the evolution series, and
 * breakdowns by locale (most-consulted), by country (visitor location), and by
 * page (most-consulted paths).
 *
 * The `live` window reads the per-minute session activity (last hour only).
 * Sub-day windows (`1h`, `24h`) are served from the short-term counters, which
 * only retain about two days; everything longer reads the permanent daily
 * rollups.
 *
 * @param projectId - The project to report on.
 * @param range - The rolling window to report over.
 * @param visitors - Visitors to keep, everyone but the team by default.
 * @returns The audience statistics.
 */
export const getAudience = async (
  projectId: Types.ObjectId,
  range: AudienceRange = DEFAULT_AUDIENCE_RANGE,
  visitors?: VisitorFilter
): Promise<AudienceStats> => {
  const dataSince = await getFirstDataDay(projectId);
  const { hours, granularity } =
    range === 'all'
      ? getAllTimeDefinition(dataSince)
      : RANGE_DEFINITIONS[range];
  const scope: AnalyticsScope = { projectId, ...getVisitorCondition(visitors) };
  const isSubDay = granularity === 'minute' || granularity === 'hour';

  const [usersToday, usersLast7Days, windowStats] = await Promise.all([
    AnalyticsVisitorModel.countDocuments({ ...scope, day: dayOffset(0) }),
    countDistinctVisitors(scope, dayOffset(6)),
    range === 'live'
      ? getLiveAudience(scope)
      : isSubDay
        ? getSubDayAudience(scope, range, granularity, hours)
        : getDailyAudience(scope, range, granularity, hours),
  ]);

  return { usersToday, usersLast7Days, dataSince, ...windowStats };
};

const PAGE_METADATA_CACHE_TTL_MS = 24 * 60 * 60 * 1000; // 24 hours
const MAX_METADATA_CACHE_SIZE = 500;
const pageMetadataCache = new Map<
  string,
  { data: PageMetadata; timestamp: number }
>();

/** Redirects followed when fetching a page's metadata. */
const MAX_PAGE_METADATA_REDIRECTS = 3;

/**
 * Fetches a page, following redirects by hand so every hop is checked to
 * resolve to a public address (no SSRF towards the backend's network).
 *
 * @param url - The page URL.
 * @returns The final response, or `null` when a hop is not public.
 */
const fetchPublicPage = async (url: string): Promise<Response | null> => {
  try {
    return await fetchPublicHttpUrl(
      url,
      {
        headers: {
          'User-Agent':
            'Mozilla/5.0 (compatible; IntlayerBot/1.0; +https://intlayer.org)',
          Accept:
            'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
        },
        signal: AbortSignal.timeout(6000),
      },
      MAX_PAGE_METADATA_REDIRECTS
    );
  } catch (error) {
    if (error instanceof UnsafeUrlError) return null;
    throw error;
  }
};

/**
 * Fetches page metadata (title and meta description) from a target URL.
 * Parses HTML via Cheerio and extracts title/og:title and description/og:description.
 * Caches responses in-memory for 24 hours.
 */
export const getPageMetadata = async (
  targetUrl: string
): Promise<PageMetadata> => {
  const cached = pageMetadataCache.get(targetUrl);
  if (cached && Date.now() - cached.timestamp < PAGE_METADATA_CACHE_TTL_MS) {
    return cached.data;
  }

  try {
    const response = await fetchPublicPage(targetUrl);

    if (!response?.ok) {
      return { title: '', description: '' };
    }

    const contentType = response.headers.get('content-type') ?? '';
    if (
      contentType &&
      !contentType.includes('text/html') &&
      !contentType.includes('xhtml')
    ) {
      return { title: '', description: '' };
    }

    const html = await response.text();
    const $ = load(html);

    const title =
      $('title').first().text().trim() ||
      $('meta[property="og:title"]').attr('content')?.trim() ||
      $('meta[name="twitter:title"]').attr('content')?.trim() ||
      '';

    const description =
      $('meta[name="description"]').attr('content')?.trim() ||
      $('meta[property="og:description"]').attr('content')?.trim() ||
      $('meta[name="twitter:description"]').attr('content')?.trim() ||
      '';

    const result: PageMetadata = { title, description };

    if (pageMetadataCache.size >= MAX_METADATA_CACHE_SIZE) {
      const firstKey = pageMetadataCache.keys().next().value;
      if (firstKey) pageMetadataCache.delete(firstKey);
    }
    pageMetadataCache.set(targetUrl, { data: result, timestamp: Date.now() });

    return result;
  } catch {
    return { title: '', description: '' };
  }
};
