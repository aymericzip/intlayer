import {
  App_Auth_SignIn,
  App_Dashboard_Profile,
} from '@intlayer/design-system/routes';
import { UserRound } from 'lucide-react';
import { useIntlayer } from 'preact-intlayer';
import { useAccount } from '../../auth/useAccount';

/** Account entry backed by the same session as the Intlayer dashboard. */
export const AccountMenu = () => {
  const { account, status, refresh } = useAccount();
  const content = useIntlayer('extension-account-menu');

  return (
    <details className="relative">
      <summary
        aria-label={content.account.value}
        className="flex size-9 cursor-pointer list-none items-center justify-center rounded-lg text-neutral hover:bg-card hover:text-text focus-visible:outline-2 focus-visible:outline-offset-2"
      >
        <UserRound size={18} aria-hidden="true" />
      </summary>
      <div className="absolute end-0 z-20 mt-2 flex min-w-52 flex-col gap-2 rounded-xl border border-text/10 bg-card p-3 text-sm shadow-lg">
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
              href={App_Dashboard_Profile}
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
            href={App_Auth_SignIn}
            target="_blank"
            rel="noreferrer"
          >
            {content.signIn}
          </a>
        )}
      </div>
    </details>
  );
};
