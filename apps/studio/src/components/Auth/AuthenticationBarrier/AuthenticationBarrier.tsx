import { useSession } from '@intlayer/design-system/api';
import { useLocation, useNavigate } from '@tanstack/react-router';
import type { LocalesValues } from 'intlayer';
import { type FC, type ReactNode, useEffect } from 'react';
import {
  type AccessRule,
  getAccessFailure,
  getAccessRedirectionUrl,
} from './accessValidation';

type AuthenticationBarrierProps = {
  children?: ReactNode;
  accessRule: AccessRule | AccessRule[];
  locale?: LocalesValues;
};

/**
 * Redirects as soon as the client session stops meeting the access rules, such
 * as after a sign-out or when the project is unselected.
 */
export const AuthenticationBarrier: FC<AuthenticationBarrierProps> = ({
  children,
  accessRule,
  locale,
}) => {
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const { session } = useSession();

  // `undefined` while the session is loading
  const failure =
    session === undefined
      ? null
      : getAccessFailure([accessRule].flat(), session);

  // oxlint-disable-next-line react/exhaustive-deps -- `pathname` changes while the redirection is in flight
  useEffect(() => {
    if (!failure) return;

    const redirectionUrl = getAccessRedirectionUrl(failure, pathname, locale);

    // A barrier still mounted during a transition must not redirect to the
    // page being opened
    if (redirectionUrl.split('?')[0] === pathname) return;

    navigate({ to: redirectionUrl, replace: true });
  }, [failure, session, navigate]);

  return children;
};
