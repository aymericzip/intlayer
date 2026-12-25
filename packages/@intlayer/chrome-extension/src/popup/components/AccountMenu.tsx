import {
  App_Auth_SignIn_Path,
  App_Dashboard_Profile_Path,
} from '@intlayer/design-system/routes';
import { UserRound } from 'lucide-react';
import type { FunctionComponent } from 'preact';
import { useIntlayer } from 'preact-intlayer';
import type { AccountState } from '../../auth/useAccount';
import type { StudioInstance } from '../../instance/studioInstance';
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
    <details className="relative">
      <summary
        aria-label={content.account.value}
        className="flex size-9 cursor-pointer list-none items-center justify-center rounded-lg text-neutral hover:bg-card hover:text-text focus-visible:outline-2 focus-visible:outline-offset-2"
      >
        <UserRound size={18} aria-hidden="true" />
      </summary>
      <div className="absolute inset-e-0 z-20 mt-2 flex min-w-52 flex-col gap-2 rounded-xl border border-text/10 bg-card p-3 text-sm shadow-lg">
        {status === 'loading' && <span>{content.loading}</span>}
        {status === 'error' && (
          <>
            <span>{content.error}</span>
            <button
              type="button"
              className="text-start underline"
              onClick={() => void refresh()}
            >
              {content.retry}
            </button>
          </>
        )}
        {status === 'ready' && account && (
          <>
            {account.name && (
              <span className="font-semibold">{account.name}</span>
            )}
            <span className="text-xs break-all text-neutral" dir="ltr">
              {account.email}
            </span>
            <a
              className="underline"
              href={`${instance.studioUrl}${App_Dashboard_Profile_Path}`}
              target="_blank"
              rel="noreferrer"
            >
              {content.profile}
            </a>
          </>
        )}
        {status === 'ready' && !account && (
          <a
            className="underline"
            href={`${instance.studioUrl}${App_Auth_SignIn_Path}`}
            target="_blank"
            rel="noreferrer"
          >
            {content.signIn}
          </a>
        )}
        <InstanceSettings
          key={instance.backendUrl}
          instance={instance}
          onInstanceChange={onInstanceChange}
        />
      </div>
    </details>
  );
};
