/** Options of a tracked goal. */
export type TrackOptions = {
  /** Numeric value of the goal (revenue, quantity…). */
  value?: number;
};

/** What {@link useTracker} returns. */
export type Tracker = {
  /**
   * Records a goal (`signup`, `cta_click`…). Intlayer attributes it to the
   * experiments the visitor takes part in. A no-op on the server, and until
   * `IntlayerAnalytics` has started the client.
   */
  track: (goal: string, options?: TrackOptions) => void;
};

const tracker: Tracker = {
  track: (goal, options) => {
    if (typeof window === 'undefined') return;

    import('@intlayer/analytics/standalone')
      .then(({ getGlobalAnalyticsClient }) => {
        getGlobalAnalyticsClient()?.track(goal, options);
      })
      .catch(() => {});
  },
};

/**
 * Tracks the goals of your app, from a client entry. Each goal is listed in
 * the Analytics page of the dashboard and counted in the results of every
 * running experiment.
 *
 * @example
 * ```tsx
 * const { track } = useTracker();
 * <button mix={on('click', () => track('cta_click'))}>Get started</button>;
 * ```
 */
export const useTracker = (): Tracker => tracker;
