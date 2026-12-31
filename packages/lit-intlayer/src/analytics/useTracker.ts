import { isEnabled } from '@intlayer/analytics/isEnabled';

/** Options of a tracked goal. */
export type TrackOptions = {
  /** Numeric value of the goal (revenue, quantity…). */
  value?: number;
};

/** Attributes of a user the reports are broken down by. */
export type AnalyticsSession = Record<
  string,
  string | number | boolean | undefined
>;

/** Signed-in user of your app. */
export type AnalyticsIdentity = {
  /** JWT of the user, verified by the backend with `analytics.auth.jwt`. */
  token: string;
  /**
   * Up to 20 attributes, such as `{ age: 34, gender: 'female', region: 'Bretagne' }`.
   * The age is only kept as a bracket (`25-34`).
   */
  session?: AnalyticsSession;
};

/** What {@link useTracker} returns. */
export type Tracker = {
  /**
   * Records a goal (`signup`, `cta_click`…). Intlayer attributes it to the
   * experiments the visitor takes part in. A no-op when analytics is off.
   */
  track: (goal: string, options?: TrackOptions) => void;
  /**
   * Attributes the next events to the signed-in user of your app, verified by
   * the backend with `analytics.auth`. Call it on load and on sign-in, and with
   * `null` on sign-out.
   */
  identify: (identity: AnalyticsIdentity | null) => void;
};

const tracker: Tracker = {
  track: (goal, options) => {
    if (process.env.INTLAYER_ANALYTICS_ENABLED === 'false' || !isEnabled) {
      return;
    }

    import('@intlayer/analytics/browser')
      .then(({ getGlobalAnalyticsClient }) => {
        getGlobalAnalyticsClient()?.track(goal, options);
      })
      .catch(() => {});
  },
  identify: (identity) => {
    if (process.env.INTLAYER_ANALYTICS_ENABLED === 'false' || !isEnabled) {
      return;
    }

    import('@intlayer/analytics/browser')
      .then(({ identifyUser }) => identifyUser(identity))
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
