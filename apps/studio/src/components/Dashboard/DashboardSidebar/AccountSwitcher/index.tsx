'use client';

import { useUser } from '@intlayer/design-system/api';
import { Avatar } from '@intlayer/design-system/avatar';
import { Loader } from '@intlayer/design-system/loader';
import { App_Auth_SignIn_Path } from '@intlayer/design-system/routes';
import { cn } from '@intlayer/design-system/utils';
import { Check, LogOut, Plus } from 'lucide-react';
import type { FC } from 'react';
import { useCallback } from 'react';
import { useIntlayer } from 'react-intlayer';
import { Link } from '#components/Link/Link';
import {
  useDeviceSessions,
  useRevokeDeviceSession,
  useSwitchDeviceSession,
} from '#hooks/useDeviceSessions';

/**
 * Props for the AccountSwitcher component
 */
export type AccountSwitcherProps = {
  /** Additional CSS classes for the outer container */
  className?: string;
};

/**
 * AccountSwitcher — displays a list of signed-in sessions on this device and
 * lets the user switch between them, sign out individually, or add another
 * account. Designed to be embedded inside a dropdown, sidebar, or modal.
 */
export const AccountSwitcher: FC<AccountSwitcherProps> = ({ className }) => {
  const { user } = useUser();

  const { data: sessions = [] } = useDeviceSessions();
  const switchAccountMutation = useSwitchDeviceSession();
  const signOutAccountMutation = useRevokeDeviceSession();

  const {
    accountSwitcherAriaLabel,
    activeAccountAriaLabel,
    switchingAccountAriaLabel,
    addAccountTitle,
    switchToAriaLabel,
    signOutAriaLabel,
  } = useIntlayer('account-switcher');

  const activeSessionToken = sessions.find(
    (session) => session.user.id === user?.id
  )?.token;

  const isSwitching =
    switchAccountMutation.isPending || signOutAccountMutation.isPending;

  /** Token of the session currently being switched to or signed out of */
  const pendingSessionToken = switchAccountMutation.isPending
    ? switchAccountMutation.variables
    : signOutAccountMutation.isPending
      ? signOutAccountMutation.variables
      : undefined;

  const handleSwitch = useCallback(
    (token: string) => {
      switchAccountMutation.mutate(token);
    },
    [switchAccountMutation]
  );

  const handleSignOut = useCallback(
    (token: string) => {
      signOutAccountMutation.mutate(token);
    },
    [signOutAccountMutation]
  );

  const hasMultipleSessions = sessions.length > 1;

  if (sessions.length === 0) {
    return null;
  }

  return (
    <section
      aria-label={accountSwitcherAriaLabel.value}
      className={cn(
        'flex flex-col gap-0.5',
        isSwitching && 'pointer-events-none opacity-50',
        className
      )}
    >
      {hasMultipleSessions && (
        <>
          {sessions.map((session) => {
            const isActive = session.token === activeSessionToken;
            const isPending = session.token === pendingSessionToken;
            const displayName =
              session.user.name ?? session.user.email.split('@')[0];

            return (
              <div
                key={session.token}
                className="group/session flex items-center gap-0.5 rounded-lg"
              >
                <button
                  type="button"
                  aria-label={switchToAriaLabel({ name: displayName }).value}
                  aria-current={isActive ? 'true' : undefined}
                  aria-busy={isPending}
                  onClick={() => handleSwitch(session.token)}
                  className={cn(
                    'flex min-w-0 flex-1 items-center gap-3 rounded-lg px-2 py-2 text-start transition-colors',
                    'hover:bg-text/5 focus-visible:bg-text/5 focus-visible:outline-none',
                    isActive && 'bg-text/5'
                  )}
                >
                  <Avatar
                    fullname={displayName}
                    src={session.user.image ?? undefined}
                    size="sm"
                    isLoggedIn
                    className="shrink-0"
                  />

                  <span className="flex min-w-0 flex-1 flex-col">
                    <span className="truncate text-sm leading-tight font-semibold text-text">
                      {displayName}
                    </span>
                    <span className="truncate text-xs leading-snug text-neutral">
                      {session.user.email}
                    </span>
                  </span>

                  {isPending ? (
                    <Loader
                      className="size-4 shrink-0"
                      aria-label={switchingAccountAriaLabel.value}
                      isLoading
                    />
                  ) : (
                    isActive && (
                      <Check
                        size={14}
                        className="shrink-0 text-text"
                        aria-label={activeAccountAriaLabel.value}
                      />
                    )
                  )}
                </button>

                <button
                  type="button"
                  aria-label={signOutAriaLabel({ name: displayName }).value}
                  title={signOutAriaLabel({ name: displayName }).value}
                  onClick={() => handleSignOut(session.token)}
                  className={cn(
                    'me-1 inline-flex size-7 shrink-0 items-center justify-center rounded-md text-neutral transition',
                    'hover:bg-error/10 hover:text-error',
                    'focus-visible:bg-error/10 focus-visible:text-error focus-visible:outline-none',
                    'opacity-0 group-focus-within/session:opacity-100 group-hover/session:opacity-100 pointer-coarse:opacity-100'
                  )}
                >
                  <LogOut size={14} className="shrink-0" aria-hidden="true" />
                </button>
              </div>
            );
          })}

          <hr className="my-1 border-neutral/10" />
        </>
      )}

      <Link
        to={App_Auth_SignIn_Path}
        label={addAccountTitle.value}
        variant="invisible-link"
        color="text"
        size="sm"
        roundedSize="sm"
        className="group flex w-full items-center gap-3 px-2 py-2 text-start transition-colors hover:bg-text/5 focus-visible:bg-text/5 focus-visible:outline-none"
      >
        <span className="flex size-7 shrink-0 items-center justify-center rounded-full border border-dashed border-neutral/40 text-neutral transition-colors group-hover:border-text/40 group-hover:text-text">
          <Plus size={14} aria-hidden="true" />
        </span>
        <span className="truncate text-sm font-medium text-text">
          {addAccountTitle}
        </span>
      </Link>
    </section>
  );
};
