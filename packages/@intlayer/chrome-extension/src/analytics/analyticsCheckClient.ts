/** Result of a visit, as in `analyticsContract` of the backend contract. */
export type AnalyticsSetupStatus =
  | 'working'
  | 'missingApplicationURL'
  | 'unreachable'
  | 'notDetected'
  | 'unknownAccessKey'
  | 'otherDomain';

export type AnalyticsSetupCheck = {
  status: AnalyticsSetupStatus;
  /** ISO date Studio last stored an event at, `null` when never. */
  lastEventAt: string | null;
};

export type AnalyticsSetupProject = {
  id: string;
  name: string;
  applicationURL: string;
};

/** Most projects visited for one page: each visit opens a browser. */
const MAX_CHECKED_PROJECTS = 3;

/** Result of a check, `null` project when no project covers the page. */
export type AnalyticsCheckResult =
  | { project: null }
  | { project: AnalyticsSetupProject; check: AnalyticsSetupCheck };

export type CheckPageAnalyticsOptions = {
  /** Page of the inspected site. */
  pageUrl: string;
  /** Origin of the backend of the Studio instance. */
  backendUrl: string;
  /** Aborts the pending request. */
  signal?: AbortSignal;
};

/** Reads an analytics route with the browser session of the user. */
const getAnalyticsData = async <Data>(
  endpoint: string,
  signal?: AbortSignal
): Promise<Data> => {
  const response = await fetch(endpoint, {
    credentials: 'include',
    cache: 'no-store',
    signal,
  });

  if (!response.ok) {
    throw new Error(`Analytics check failed (${response.status})`);
  }

  const { data } = (await response.json()) as { data?: Data | null };
  if (!data) throw new Error('Analytics check returned no data');

  return data;
};

/**
 * Checks the analytics of the site of a page: finds the project of the user
 * whose application URL covers it, then lets the backend visit that
 * application and tell when Studio last received an event.
 *
 * Several projects can share a domain. The one that owns the access key of the
 * site is the right one, so the next is tried on `unknownAccessKey`.
 */
export const checkPageAnalytics = async ({
  pageUrl,
  backendUrl,
  signal,
}: CheckPageAnalyticsOptions): Promise<AnalyticsCheckResult> => {
  const setupCheckUrl = `${backendUrl}/api/analytics/setup-check`;
  // The path and query of the page stay in the browser
  const { origin } = new URL(pageUrl);
  const projects = await getAnalyticsData<AnalyticsSetupProject[]>(
    `${setupCheckUrl}/projects?${new URLSearchParams({ url: origin })}`,
    signal
  );

  let result: AnalyticsCheckResult = { project: null };

  for (const project of projects.slice(0, MAX_CHECKED_PROJECTS)) {
    const check = await getAnalyticsData<AnalyticsSetupCheck>(
      `${setupCheckUrl}?${new URLSearchParams({ projectId: project.id, url: origin })}`,
      signal
    );

    if (check.status !== 'unknownAccessKey') return { project, check };
    if (!result.project) result = { project, check };
  }

  return result;
};
