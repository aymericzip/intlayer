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

export type CheckPageAnalyticsOptions = {
  /** Project of the inspected site. */
  projectId: string;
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
 * Checks the analytics of a site: the backend visits the application of its
 * project, and tells when Studio last received an event.
 */
export const checkPageAnalytics = ({
  projectId,
  pageUrl,
  backendUrl,
  signal,
}: CheckPageAnalyticsOptions): Promise<AnalyticsSetupCheck> =>
  getAnalyticsData<AnalyticsSetupCheck>(
    `${backendUrl}/api/analytics/setup-check?${new URLSearchParams({
      projectId,
      // The path and query of the page stay in the browser
      url: new URL(pageUrl).origin,
    })}`,
    signal
  );
