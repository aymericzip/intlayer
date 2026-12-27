import { Button } from '@intlayer/design-system/button';
import { User as UserRound } from '@intlayer/design-system/icons';
import { Link } from '@intlayer/design-system/link';
import {
  App_Auth_SignIn_Path,
  App_Dashboard_Profile_Path,
} from '@intlayer/design-system/routes';
import type { FunctionComponent } from 'preact';
import { useIntlayer } from 'preact-intlayer';
import type { AccountState } from '../../auth/useAccount';
import type { StudioInstance } from '../../instance/studioInstance';
import { HeaderMenu } from './HeaderMenu';
import { InstanceSettings } from './InstanceSettings';

/** Account entry backed by the same session as Intlayer Studio. */
export const AccountMenu: FunctionComponent<{
  accountState: AccountState;
  instance: StudioInstance;
  onInstanceChange: (instance: StudioInstance) => void;
}> = ({ accountState, instance, onInstanceChange }) => {
  const { account, status, refresh } = accountState;
  const content = useIntlayer('extension-account-menu');

  return (
    <HeaderMenu
      identifier="account"
      label={content.account.value}
      Icon={UserRound}
    >
      <div className="flex w-60 flex-col gap-3">
        {status === 'loading' && <span>{content.loading}</span>}
        {status === 'error' && (
          <>
            <span>{content.error}</span>
            <Button
              label={content.retry.value}
              variant="outline"
              color="text"
              size="sm"
              roundedSize="full"
              onClick={() => void refresh()}
            >
              {content.retry}
            </Button>
          </>
        )}
        {status === 'ready' && account && (
          <>
            {account.name && (
              <span className="font-medium text-text">{account.name}</span>
            )}
            <span
              className="-mt-2 text-xs break-all text-muted-foreground"
              dir="ltr"
            >
              {account.email}
            </span>
            <Link
              href={`${instance.studioUrl}${App_Dashboard_Profile_Path}`}
              label={content.profile.value}
              isExternalLink
              color="text"
            >
              {content.profile}
            </Link>
          </>
        )}
        {status === 'ready' && !account && (
          <Link
            href={`${instance.studioUrl}${App_Auth_SignIn_Path}`}
            label={content.signIn.value}
            isExternalLink
            color="text"
          >
            {content.signIn}
          </Link>
        )}
        <InstanceSettings
          key={instance.backendUrl}
          instance={instance}
          onInstanceChange={onInstanceChange}
        />
      </div>
    </HeaderMenu>
  );
};
