import type { SessionAPI } from '@intlayer/backend-contract/session';
import {
  App_Auth_SignIn_Path,
  App_Dashboard_Organization_Path,
  App_Dashboard_Projects_Path,
  App_Home_Path,
} from '@intlayer/design-system/routes';
import {
  getLocalizedUrl,
  getPathWithoutLocale,
  type LocalesValues,
} from 'intlayer';

/**
 * What a page needs from the session. Every rule but `authenticated` implies a
 * signed-in user, and `project-required` implies an organization.
 */
export type AccessRule =
  | 'authenticated'
  | 'admin'
  | 'organization-required'
  | 'project-required';

declare module '@tanstack/react-router' {
  interface StaticDataRouteOption {
    /**
     * Access required by the route and its children, enforced by the
     * `_dashboard` layout on top of `authenticated`.
     */
    accessRule?: AccessRule;
  }
}

/** Reason why a session failed the access rules. */
export type AccessRuleFailure =
  | 'unauthenticated'
  | 'not-admin'
  | 'organization-missing'
  | 'project-missing';

/**
 * Returns the first rule the session breaks, or `null` when access is granted.
 *
 * Authentication is checked first: sending a signed-out user to the
 * organization page would only trigger another redirection.
 */
export const getAccessFailure = (
  accessRules: readonly AccessRule[],
  session: SessionAPI | null
): AccessRuleFailure | null => {
  if (accessRules.length === 0) return null;

  if (!session?.user) return 'unauthenticated';

  if (
    accessRules.includes('admin') &&
    (session.user.role !== 'admin' || !session.roles?.includes('admin'))
  ) {
    return 'not-admin';
  }

  const isProjectRequired = accessRules.includes('project-required');

  if (
    !session.organization &&
    (isProjectRequired || accessRules.includes('organization-required'))
  ) {
    return 'organization-missing';
  }

  if (!session.project && isProjectRequired) return 'project-missing';

  return null;
};

/** Page where a signed-in user can fix (or leave) the failure. */
const FAILURE_PATHS: Record<
  Exclude<AccessRuleFailure, 'unauthenticated'>,
  string
> = {
  'not-admin': App_Home_Path,
  'organization-missing': App_Dashboard_Organization_Path,
  'project-missing': App_Dashboard_Projects_Path,
};

/**
 * Localized page to open after an access failure. Signed-out users go to the
 * login page, which brings them back to `pathname`.
 */
export const getAccessRedirectionUrl = (
  failure: AccessRuleFailure,
  pathname: string,
  locale?: LocalesValues
): string => {
  const path =
    failure === 'unauthenticated'
      ? `${App_Auth_SignIn_Path}?redirect_url=${encodeURIComponent(getPathWithoutLocale(pathname))}`
      : FAILURE_PATHS[failure];

  return locale ? getLocalizedUrl(path, locale) : path;
};

type RouteMatchAccess = { staticData?: { accessRule?: AccessRule } };

/** Access rules declared by the matched routes, from the layout to the page. */
export const getRouteAccessRules = (
  matches: readonly RouteMatchAccess[]
): AccessRule[] =>
  matches.flatMap(({ staticData }) => staticData?.accessRule ?? []);
