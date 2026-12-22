import { isEnabled } from '@intlayer/analytics/isEnabled';

/** Options of a tracked goal. */
export type TrackOptions = {
  /** Numeric value of the goal (revenue, quantity…). */
  value?: number;
};

/** What {@link useTracker} returns. */
export type Tracker = {
  /**
   * Records a goal (`signup`, `cta_click`…). Intlayer attributes it to the
   * experiments the visitor takes part in. A no-op when analytics is off.
   */
  track: (goal: string, options?: TrackOptions) => void;
};

const tracker: Tracker = {
  track: (goal, options) => {
    if (process.env.INTLAYER_ANALYTICS_ENABLED === 'false' || !isEnabled) {
      return;
    }

    import('@intlayer/analytics')
      .then(({ getGlobalAnalyticsClient }) => {
        getGlobalAnalyticsClient()?.track(goal, options);
      })
      .catch(() => {});
  },
};

/**
 * Tracks the goals of your app. Each goal is listed in the Analytics page of
 * the dashboard and counted in the results of every running experiment.
 *
 * @example
 * ```ts
 * const { track } = useTracker();
 *
 * html`<button @click=${() => track('cta_click')}>Get started</button>`;
 * ```
 */
export const useTracker = (): Tracker => tracker;
