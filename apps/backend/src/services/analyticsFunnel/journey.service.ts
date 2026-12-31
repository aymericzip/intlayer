import { AnalyticsJourneyModel } from '@schemas/analyticsFunnel.schema';
import type { Types } from 'mongoose';
import type {
  AnalyticsJourneyStep,
  IncomingAnalyticsEvent,
  VisitorFields,
} from '@/types/analytics.types';

/** Pages and goals kept per visit; the next ones are dropped. */
export const MAX_JOURNEY_STEPS = 200;

/**
 * Pathname shared by every language of a page: without its locale prefix nor
 * trailing slash (`/fr/pricing/` → `/pricing`).
 *
 * @param pathname - Pathname of the page.
 * @param locales - Locales that can prefix it.
 */
export const normalizePagePath = (
  pathname: string,
  locales: readonly string[]
): string => {
  const [, firstSegment = '', ...otherSegments] = pathname.split('/');
  const isPrefixed = locales.some(
    (locale) =>
      locale !== '' && locale.toLowerCase() === firstSegment.toLowerCase()
  );
  const path = isPrefixed ? `/${otherSegments.join('/')}` : pathname;

  return path.replace(/\/+$/, '') || '/';
};

/**
 * Pages and goals of a flush, oldest first. A page reported twice in a row in
 * the same language counts once.
 *
 * @param events - Sanitized events of one flush.
 * @param locales - Locales of the project.
 */
export const collectJourneySteps = (
  events: IncomingAnalyticsEvent[],
  locales: readonly string[]
): AnalyticsJourneyStep[] => {
  const steps: AnalyticsJourneyStep[] = [];
  const orderedEvents = [...events].sort((first, second) => first.t - second.t);

  for (const event of orderedEvents) {
    const locale = event.locale || undefined;
    const at = new Date(event.t);

    if (event.type === 'conversion' && event.goal) {
      steps.push({
        type: 'goal',
        value: event.goal,
        locale,
        at,
        ...(event.value && { amount: event.value }),
      });
      continue;
    }
    if (event.type !== 'page_view' || !event.url) continue;

    const value = normalizePagePath(event.url, [...locales, event.locale]);
    const previousStep = steps.at(-1);
    const isRepeated =
      previousStep?.type === 'page' &&
      previousStep.value === value &&
      previousStep.locale === locale;

    if (!isRepeated) steps.push({ type: 'page', value, locale, at });
  }

  return steps;
};

/**
 * Appends the pages and goals of a flush to the visit they belong to.
 *
 * @param projectId - The project visited.
 * @param sessionHash - Hashed session of the visit.
 * @param events - Sanitized events, without the goals attributed to
 *   experiments, which repeat a goal.
 * @param context - Country and domain of the visit, what is known of its user,
 *   locales of the project.
 */
export const recordJourney = async (
  projectId: Types.ObjectId,
  sessionHash: string,
  events: IncomingAnalyticsEvent[],
  {
    country = 'ZZ',
    domain,
    locales = [],
    visitor = {},
  }: {
    country?: string;
    domain?: string;
    locales?: string[];
    visitor?: VisitorFields;
  }
): Promise<void> => {
  const steps = collectJourneySteps(
    // An older SDK attributes the goals itself, after sending them alone
    events.filter(({ experimentKey }) => !experimentKey),
    locales
  ).map((step) => (domain ? { ...step, domain } : step));
  const [firstStep] = steps;

  if (!firstStep) return;

  await AnalyticsJourneyModel.updateOne(
    { projectId, sessionHash },
    {
      $setOnInsert: { projectId, sessionHash, country },
      // The user can sign in after their first pages
      ...(Object.keys(visitor).length > 0 && { $set: visitor }),
      $min: { startedAt: firstStep.at },
      // Sorted: the flush of a closing page can arrive after the next one
      $push: {
        steps: { $each: steps, $sort: { at: 1 }, $slice: MAX_JOURNEY_STEPS },
      },
    },
    { upsert: true }
  );
};
