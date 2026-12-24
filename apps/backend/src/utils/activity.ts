import type { ActivityEventAPI } from '@intlayer/backend-contract/common';

/** Number of events returned, and read from each source. */
export const RECENT_EVENT_COUNT = 10;

export type ActivityEvent = Omit<ActivityEventAPI, 'date'> & { date: Date };

type Activity = { lastActiveAt: Date | null; events: ActivityEvent[] };

/** Latest of the given dates, or `null` without any. */
export const getLatestDate = (
  dates: (Date | null | undefined)[]
): Date | null => {
  const times = dates
    .filter((date): date is Date => Boolean(date))
    .map((date) => new Date(date).getTime());

  return times.length > 0 ? new Date(Math.max(...times)) : null;
};

/** The latest events, newest first. Those without a date are left out. */
export const getLatestEvents = (events: ActivityEvent[]): ActivityEvent[] =>
  events
    .filter(({ date }) => Boolean(date))
    .sort(
      (first, second) =>
        new Date(second.date).getTime() - new Date(first.date).getTime()
    )
    .slice(0, RECENT_EVENT_COUNT);

/** Maps an activity to its API shape: dates as ISO strings. */
export const mapActivityToAPI = <TActivity extends Activity>({
  lastActiveAt,
  events,
  ...counters
}: TActivity) => ({
  ...counters,
  lastActiveAt: lastActiveAt ? new Date(lastActiveAt).toISOString() : null,
  events: events.map(({ date, ...event }): ActivityEventAPI => ({
    ...event,
    date: new Date(date).toISOString(),
  })),
});
