'use client';

import type { SessionAPI } from '@intlayer/backend-contract/session';
import { analytics, auth } from '@intlayer/config/built';
import { useQuery } from '@tanstack/react-query';
import { type FC, useEffect } from 'react';
import { type AnalyticsSession, useTracker } from 'react-intlayer/analytics';
import { useSession } from '../api/useAuth/useSession';
import { getAuthAPI } from '../libs/auth';

/** Renewed at half the life of a token, one hour. */
const TOKEN_REFRESH_INTERVAL = 30 * 60 * 1000;

/**
 * Attributes of a user the reports are filtered by. Never a name nor an email.
 *
 * @param session - Session of the user.
 */
export const getAnalyticsAttributes = ({
  user,
  organization,
  roles,
}: SessionAPI): AnalyticsSession => ({
  plan: organization
    ? (organization.plan?.type ?? 'free').toLowerCase()
    : undefined,
  role: organization
    ? roles.includes('org_admin')
      ? 'admin'
      : 'member'
    : undefined,
  login_method: user.lastLoginMethod,
});

/**
 * Gives the signed-in user to Intlayer Analytics, and forgets them on sign-out.
 * Place it under `ReactQueryProvider`.
 */
export const AnalyticsIdentity: FC = () => {
  const { session } = useSession();
  const { identify } = useTracker();
  const isCollecting = Boolean(auth?.clientId && analytics?.enabled);
  // Every visitor of the demo shares one account
  const user = session?.isDemo ? null : session && session.user;

  const { data: token } = useQuery({
    queryKey: ['analyticsToken', user?.id],
    queryFn: () => getAuthAPI().getAnalyticsToken(),
    enabled: isCollecting && Boolean(user),
    staleTime: TOKEN_REFRESH_INTERVAL,
    refetchInterval: TOKEN_REFRESH_INTERVAL,
    refetchOnWindowFocus: true,
    // Statistics only: the next interval asks again
    retry: false,
  });

  useEffect(() => {
    // Unknown while loading, or when the backend did not answer
    if (!isCollecting || user === undefined) return;

    if (!user) {
      identify(null);
    } else if (token && session) {
      identify({ token, session: getAnalyticsAttributes(session) });
    }
  }, [isCollecting, user, token, session, identify]);

  return null;
};
