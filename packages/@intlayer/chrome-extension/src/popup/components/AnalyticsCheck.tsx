import { Button } from '@intlayer/design-system/button';
import { App_Auth_SignIn_Path } from '@intlayer/design-system/routes';
import type { FunctionComponent } from 'preact';
import { useIntlayer, useLocale } from 'preact-intlayer';
import { useEffect, useRef, useState } from 'preact/hooks';
import {
  type AnalyticsCheckResult,
  checkPageAnalytics,
} from '../../analytics/analyticsCheckClient';
import type { AccountState } from '../../auth/useAccount';
import { formatElapsedTime } from '../../format/formatElapsedTime';
import type { StudioInstance } from '../../instance/studioInstance';
import { StatusIcon } from './StatusIcon';

type CheckState =
  | { step: 'idle' | 'checking' | 'failed' }
  | { step: 'done'; result: AnalyticsCheckResult };

/** Outcome of a check, in words. */
const CheckResult: FunctionComponent<{ result: AnalyticsCheckResult }> = ({
  result,
}) => {
  const { noProject, received, notReceived, statuses } =
    useIntlayer('analytics-check');
  const { locale } = useLocale();

  if (!result.project) {
    return (
      <>
        <StatusIcon status="warning" />
        <span>{noProject}</span>
      </>
    );
  }

  const { status, lastEventAt } = result.check;

  if (status !== 'working') {
    return (
      <>
        <StatusIcon status="error" />
        <span>{statuses[status]}</span>
      </>
    );
  }

  return (
    <>
      <StatusIcon status={lastEventAt ? 'success' : 'warning'} />
      <span>
        {lastEventAt
          ? received({ time: formatElapsedTime(lastEventAt, locale) })
          : notReceived}
      </span>
    </>
  );
};

/**
 * Line shown on sites built with Intlayer: checks that their analytics reach
 * the project of the signed-in user in Studio.
 */
export const AnalyticsCheck: FunctionComponent<{
  pageUrl: string;
  accountState: AccountState;
  instance: StudioInstance;
}> = ({ pageUrl, accountState: { account, status }, instance }) => {
  const {
    label,
    checkButton,
    checkAgain,
    checking,
    signInDescription,
    signInButton,
    failed,
  } = useIntlayer('analytics-check');
  const [state, setState] = useState<CheckState>({ step: 'idle' });
  const abortControllerRef = useRef<AbortController | null>(null);

  useEffect(() => () => abortControllerRef.current?.abort(), []);

  const runCheck = async (): Promise<void> => {
    const abortController = new AbortController();
    abortControllerRef.current = abortController;
    setState({ step: 'checking' });

    try {
      const result = await checkPageAnalytics({
        pageUrl,
        backendUrl: instance.backendUrl,
        signal: abortController.signal,
      });
      if (!abortController.signal.aborted) setState({ step: 'done', result });
    } catch {
      if (!abortController.signal.aborted) setState({ step: 'failed' });
    }
  };

  const openSignIn = (): void => {
    // The panel reads the session again once it is back in focus
    void chrome.tabs.create({
      url: `${instance.studioUrl}${App_Auth_SignIn_Path}`,
    });
  };

  const buttonLabel =
    state.step === 'done' || state.step === 'failed' ? checkAgain : checkButton;

  return (
    <div className="mt-2.5 flex flex-col gap-1.5 border-t border-text/10 pt-2.5">
      <div className="flex items-center justify-between gap-2">
        <h4 className="m-0 text-[10px] font-semibold tracking-wide text-neutral uppercase">
          {label}
        </h4>
        {account ? (
          <Button
            variant="outline"
            color="text"
            size="sm"
            label={buttonLabel.value}
            isLoading={state.step === 'checking'}
            onClick={() => void runCheck()}
          >
            {buttonLabel}
          </Button>
        ) : (
          <Button
            variant="outline"
            color="text"
            size="sm"
            label={signInButton.value}
            isLoading={status === 'loading'}
            onClick={openSignIn}
          >
            {signInButton}
          </Button>
        )}
      </div>
      {!account && status !== 'loading' && (
        <p className="m-0 text-xs text-neutral">{signInDescription}</p>
      )}
      <output className="flex gap-1.5 text-xs text-neutral empty:hidden">
        {state.step === 'checking' && checking}
        {state.step === 'failed' && (
          <>
            <StatusIcon status="error" />
            <span>{failed}</span>
          </>
        )}
        {state.step === 'done' && <CheckResult result={state.result} />}
      </output>
    </div>
  );
};
