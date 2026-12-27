'use client';

import { useUser } from '@intlayer/design-system/api';
import { Avatar } from '@intlayer/design-system/avatar';
import { Button } from '@intlayer/design-system/button';
import { Check, LogOut, Plus } from '@intlayer/design-system/icons';
import { Loader } from '@intlayer/design-system/loader';
import { PopoverHint } from '@intlayer/design-system/popover';
import { App_Auth_SignIn_Path } from '@intlayer/design-system/routes';
import { cn } from '@intlayer/design-system/utils';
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

  /** Token of the session being switched to, if any */
  const switchingSessionToken = switchAccountMutation.isPending
    ? switchAccountMutation.variables
    : undefined;

  /** Token of the session being signed out, if any */
  const signingOutSessionToken = signOutAccountMutation.isPending
    ? signOutAccountMutation.variables
    : undefined;

  const isBusy =
    switchAccountMutation.isPending || signOutAccountMutation.isPending;

  const handleSwitch = useCallback(
    (token: string) => {
      if (isBusy) return;
      switchAccountMutation.mutate(token);
    },
    [switchAccountMutation, isBusy]
  );

  const handleSignOut = useCallback(
    (token: string) => {
      if (isBusy) return;
      signOutAccountMutation.mutate(token);
    },
    [signOutAccountMutation, isBusy]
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
        isBusy && 'pointer-events-none',
        className
      )}
    >
      {hasMultipleSessions && (
        <>
          {sessions.map((session) => {
            const isActive = session.token === activeSessionToken;
            const isSwitching = session.token === switchingSessionToken;
            const isSigningOut = session.token === signingOutSessionToken;
            const displayName =
              session.user.name ?? session.user.email.split('@')[0];
            const signOutLabel = signOutAriaLabel({ name: displayName }).value;

            return (
              <div
                key={session.token}
                className={cn(
                  'group/session flex items-center gap-0.5 transition-opacity',
                  isBusy && !isSwitching && !isSigningOut && 'opacity-50'
                )}
              >
                <Button
                  label={switchToAriaLabel({ name: displayName }).value}
                  aria-current={isActive ? 'true' : undefined}
                  aria-busy={isSwitching}
                  aria-disabled={isBusy}
                  onClick={() => handleSwitch(session.token)}
                  variant="hoverable"
                  color="text"
                  size="custom"
                  roundedSize="sm"
                  textAlign="left"
                  className="min-w-0 flex-1 p-2"
                >
                  <span className="flex min-w-0 items-center gap-3">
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
                      <span className="truncate text-xs leading-snug font-normal text-neutral">
                        {session.user.email}
                      </span>
                    </span>

                    {isSwitching ? (
                      <Loader
                        className="size-4 flex-none"
                        aria-label={switchingAccountAriaLabel.value}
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
                  </span>
                </Button>

                <PopoverHint
                  hint={signOutLabel}
                  xAlign="end"
                  className="me-1 shrink-0"
                  panelClassName="whitespace-nowrap px-3 py-2"
                >
                  {/* `isLoading` would disable the button: it would lose the
                      focus that keeps the dropdown open */}
                  <Button
                    label={signOutLabel}
                    Icon={isSigningOut ? Loader : LogOut}
                    aria-busy={isSigningOut}
                    aria-disabled={isBusy}
                    onClick={() => handleSignOut(session.token)}
                    variant="hoverable"
                    color="custom"
                    size="icon-md"
                    roundedSize="sm"
                    className={cn(
                      'text-neutral hover:text-error focus-visible:bg-error/10 focus-visible:text-error',
                      !isSigningOut &&
                        'opacity-0 group-focus-within/session:opacity-100 group-hover/session:opacity-100 pointer-coarse:opacity-100'
                    )}
                  />
                </PopoverHint>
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
        className={cn(
          'group flex w-full items-center gap-3 px-2 py-2 text-start transition hover:bg-text/5 focus-visible:bg-text/5 focus-visible:outline-none',
          isBusy && 'opacity-50'
        )}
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
