import { getGlobalAnalyticsClient } from './globalManager';

/**
 * Attributes of a user, each a filter of the reports. The usual ones below have
 * a translated name in Studio, and any other is accepted.
 */
export type AnalyticsSession = {
  /** Such as `free` or `pro`. */
  plan?: string;
  /** Such as `admin` or `member`. */
  role?: string;
  /** ISO 3166-1 code, such as `FR`: Studio shows the name of the country. */
  country?: string;
  region?: string;
  /** In years. Only its bracket is kept, such as `25-34`. */
  age?: number;
  gender?: string;
  /** Number of employees, kept as a bracket such as `11-50`, or your own groups. */
  company_size?: number | string;
  industry?: string;
  /** Such as `google` or `email`. */
  login_method?: string;
  [attribute: string]: string | number | boolean | undefined;
};

/** Signed-in user of your app. */
export type AnalyticsIdentity = {
  /** JWT of the user, verified by the backend with `analytics.auth.jwt`. */
  token: string;
  /**
   * Any attributes, 20 at most, such as `{ age: 34, plan: 'pro' }`. Leave out
   * those you do not know.
   */
  session?: AnalyticsSession;
};

/**
 * Key on `window` holding the identity: `identify()` often runs before the
 * client has loaded, and bundlers can include this module twice.
 */
const IDENTITY_KEY = '__intlayer_analytics_identity__';

type WindowWithIdentity = typeof window & {
  [IDENTITY_KEY]?: AnalyticsIdentity | null;
};

/**
 * Identity declared on this page: `null` once signed out, `undefined` as long
 * as `identify()` was not called.
 */
export const getAnalyticsIdentity = (): AnalyticsIdentity | null | undefined =>
  typeof window === 'undefined'
    ? undefined
    : (window as WindowWithIdentity)[IDENTITY_KEY];

/**
 * Attributes the next events to the signed-in user of the app, or to no one
 * with `null`. The backend verifies the JWT against `analytics.auth.jwt`.
 *
 * @param identity - JWT and attributes of the user, `null` on sign-out.
 */
export const identifyUser = (identity: AnalyticsIdentity | null): void => {
  if (typeof window === 'undefined') return;

  (window as WindowWithIdentity)[IDENTITY_KEY] = identity;
  getGlobalAnalyticsClient()?.identify(identity);
};

/**
 * Subject (`sub`) of a JWT, not verified: it only tells whether a cached
 * ingest token still belongs to the same user.
 */
const readTokenSubject = (token: string): string | null => {
  try {
    const payload = token.split('.')[1] ?? '';
    const { sub: subject } = JSON.parse(
      atob(payload.replace(/-/g, '+').replace(/_/g, '/'))
    ) as { sub?: unknown };

    return typeof subject === 'string' ? subject : null;
  } catch {
    return null;
  }
};

/**
 * Tells whether two identities give the same ingest token: a renewed JWT of
 * the same user, with the same attributes, does.
 */
export const getIdentityKey = ({ token, session }: AnalyticsIdentity): string =>
  JSON.stringify([readTokenSubject(token), session]);
