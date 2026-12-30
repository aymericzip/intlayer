/**
 * Limits of each plan of Intlayer Cloud: enforced by the backend, displayed by
 * the pricing page. Self-hosted instances have none of them.
 */

/** Billing plan tiers. `ENTERPRISE` is sold under the name "Business". */
export type PlanType = 'FREE' | 'PREMIUM' | 'ENTERPRISE' | 'LIFETIME';

/** What a plan grants. A missing limit means unlimited. */
export type PlanLimits = {
  numberOfOrganizationUsers?: number;
  numberOfProjects?: number;
  /** Records and assets of the organization, in MB. */
  totalStorage?: number;
  /** A/B tests running at the same time in the organization. */
  numberOfActiveExperiments?: number;
  /** `intlayer live` servers connected at the same time, for each project. */
  numberOfLiveServers?: number;
  /** AI credits granted each calendar month (UTC) on Intlayer's AI key. */
  monthlyAICredits: number;
  /** Whether a new SSO provider can be registered. */
  hasSSO: boolean;
};

export const PLAN_LIMITS = {
  FREE: {
    numberOfOrganizationUsers: 2,
    numberOfProjects: 2,
    totalStorage: 50,
    numberOfActiveExperiments: 1,
    numberOfLiveServers: 1,
    monthlyAICredits: 100,
    hasSSO: false,
  },
  PREMIUM: {
    numberOfOrganizationUsers: 20,
    numberOfProjects: 10,
    totalStorage: 500,
    numberOfActiveExperiments: 3,
    numberOfLiveServers: 3,
    monthlyAICredits: 10_000,
    hasSSO: false,
  },
  ENTERPRISE: {
    totalStorage: 10_000,
    numberOfLiveServers: 20,
    monthlyAICredits: 50_000,
    hasSSO: true,
  },
  LIFETIME: {
    totalStorage: 10_000,
    numberOfLiveServers: 5,
    // Paid once: recurring AI costs stay on the customer's own AI key
    monthlyAICredits: 0,
    hasSSO: true,
  },
} as const satisfies Record<PlanType, PlanLimits>;

/** Commercial name of each plan, the same in every language. */
export const PLAN_NAMES = {
  FREE: 'Free',
  PREMIUM: 'Premium',
  ENTERPRISE: 'Business',
  LIFETIME: 'Lifetime',
} as const satisfies Record<PlanType, string>;
