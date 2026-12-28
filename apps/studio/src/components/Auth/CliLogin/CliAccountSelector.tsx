import { useSession } from '@intlayer/design-system/api';
import { Avatar } from '@intlayer/design-system/avatar';
import { Button, MagneticButton } from '@intlayer/design-system/button';
import { Container } from '@intlayer/design-system/container';
import { Check } from '@intlayer/design-system/icons';
import { EnterShortcutIcon } from '@intlayer/design-system/keyboard-shortcut';
import { Loader } from '@intlayer/design-system/loader';
import { cn } from '@intlayer/design-system/utils';
import type { FC } from 'react';
import { useIntlayer } from 'react-intlayer';
import {
  type DeviceSession,
  useDeviceSessions,
  useSwitchDeviceSession,
} from '#hooks/useDeviceSessions';
import { useSubmitOnEnter } from '#hooks/useSubmitOnEnter';
import { AuthPanel } from '../AuthPanel';

type CliAccountSelectorProps = {
  /** Called once the user confirmed the active account for the CLI login */
  onConfirm: () => void;
  /** Called when the user wants to sign in with an account not yet on this device */
  onUseAnotherAccount: () => void;
};

const getDisplayName = (user: DeviceSession['user']): string =>
  user.name ?? user.email.split('@')[0];

/**
 * Lets a user who already holds one or more sessions on this device pick the
 * account the CLI should be authenticated with, or sign in with another one.
 */
export const CliAccountSelector: FC<CliAccountSelectorProps> = ({
  onConfirm,
  onUseAnotherAccount,
}) => {
  const { session } = useSession();
  const activeUser = session?.user;

  const { data: deviceSessions = [] } = useDeviceSessions({
    enabled: Boolean(activeUser),
  });
  const {
    mutate: switchDeviceSession,
    isPending: isSwitching,
    variables: switchingSessionToken,
  } = useSwitchDeviceSession();

  const { accountSelector } = useIntlayer('cli-login-flow');

  const activeDeviceSession: DeviceSession | undefined =
    deviceSessions.find((deviceSession) =>
      activeUser ? deviceSession.user.id === String(activeUser.id) : false
    ) ??
    (activeUser
      ? {
          token: '',
          user: {
            id: String(activeUser.id),
            name: activeUser.name,
            email: activeUser.email,
            image: activeUser.image,
          },
        }
      : undefined);

  const sessions: DeviceSession[] =
    activeDeviceSession &&
    !deviceSessions.some(
      (deviceSession) => deviceSession.user.id === activeDeviceSession.user.id
    )
      ? [activeDeviceSession, ...deviceSessions]
      : deviceSessions;

  const activeDisplayName = activeDeviceSession
    ? getDisplayName(activeDeviceSession.user)
    : '';

  const canConfirm = Boolean(activeDeviceSession) && !isSwitching;

  useSubmitOnEnter(onConfirm, canConfirm);

  return (
    <AuthPanel
      glyph="user"
      title={accountSelector.title}
      description={accountSelector.description}
      footer={
        <Button
          variant="link"
          color="text"
          label={accountSelector.useAnotherAccount.value}
          onClick={onUseAnotherAccount}
          disabled={isSwitching}
        >
          {accountSelector.useAnotherAccount}
        </Button>
      }
    >
      <Container
        padding="none"
        roundedSize="2xl"
        border
        borderColor="neutral"
        className="overflow-hidden"
      >
        <ul
          aria-label={accountSelector.listAriaLabel.value}
          className="flex flex-col divide-y divide-neutral/15"
        >
          {sessions.map((deviceSession) => {
            const isActive =
              deviceSession.user.id === activeDeviceSession?.user.id;
            const isSwitchingToThisSession =
              isSwitching && switchingSessionToken === deviceSession.token;
            const displayName = getDisplayName(deviceSession.user);

            return (
              <li key={deviceSession.user.id}>
                <button
                  type="button"
                  aria-label={
                    isActive
                      ? `${displayName}, ${accountSelector.activeAccountAriaLabel.value}`
                      : accountSelector.switchToAriaLabel({ name: displayName })
                          .value
                  }
                  aria-pressed={isActive}
                  aria-busy={isSwitchingToThisSession || undefined}
                  disabled={isSwitching}
                  onClick={() => {
                    if (!isActive) switchDeviceSession(deviceSession.token);
                  }}
                  className={cn(
                    'flex w-full cursor-pointer items-center gap-3 px-4 py-3 text-start transition-colors hover:bg-text/5 focus-visible:bg-text/10 focus-visible:outline-none disabled:cursor-default',
                    isActive && 'bg-text/5'
                  )}
                >
                  <Avatar
                    fullname={displayName}
                    src={deviceSession.user.image ?? undefined}
                    size="md"
                    isLoggedIn
                  />
                  <span className="flex min-w-0 flex-1 flex-col">
                    <span className="truncate font-medium text-text">
                      {displayName}
                    </span>
                    <span className="truncate text-sm text-neutral">
                      <bdi dir="ltr">{deviceSession.user.email}</bdi>
                    </span>
                  </span>
                  <span className="flex size-5 shrink-0 items-center justify-center">
                    {isSwitchingToThisSession ? (
                      <Loader className="size-5 flex-none" />
                    ) : (
                      isActive && <Check className="size-5" aria-hidden />
                    )}
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      </Container>

      <MagneticButton
        isFullWidth
        color="text"
        textAlign="center"
        IconRight={EnterShortcutIcon}
        aria-keyshortcuts="Enter"
        label={accountSelector.continueAs({ name: activeDisplayName }).value}
        onClick={onConfirm}
        disabled={!canConfirm}
      >
        {accountSelector.continueAs({ name: activeDisplayName })}
      </MagneticButton>
    </AuthPanel>
  );
};
