import { Button } from '@intlayer/design-system/button';
import { App_Auth_SignIn_Path } from '@intlayer/design-system/routes';
import { StatusMark } from '@intlayer/design-system/scan-report';
import type { ComponentChildren, FunctionComponent } from 'preact';
import { useIntlayer, useLocale } from 'preact-intlayer';
import { useEffect, useRef, useState } from 'preact/hooks';
import {
  type AnalyticsSetupCheck,
  checkPageAnalytics,
} from '../../analytics/analyticsCheckClient';
import type { AccountState } from '../../auth/useAccount';
import { formatElapsedTime } from '../../format/formatElapsedTime';
import type { StudioInstance } from '../../instance/studioInstance';

type CheckState =
  | { step: 'idle' | 'checking' | 'failed' }
  | { step: 'done'; result: AnalyticsSetupCheck };

/** Outcome of a check, in words. */
const CheckResult: FunctionComponent<{ result: AnalyticsSetupCheck }> = ({
  result: { status, lastEventAt },
}) => {
  const { received, notReceived, statuses } = useIntlayer('analytics-check');
  const { locale } = useLocale();

  if (status !== 'working') {
    return (
      <>
        <StatusMark status="error" />
        <span>{statuses[status]}</span>
      </>
    );
  }

  return (
    <>
      <StatusMark status={lastEventAt ? 'success' : 'warning'} />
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
 * their project in Studio. What it received is shown below.
 */
export const AnalyticsCheck: FunctionComponent<{
  projectId: string;
  pageUrl: string;
  accountState: AccountState;
  instance: StudioInstance;
  children?: ComponentChildren;
}> = ({
  projectId,
  pageUrl,
  accountState: { account, status },
  instance,
  children,
}) => {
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
        projectId,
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
    <div className="flex flex-col gap-3 border-t border-text/10 pt-4">
      <div className="flex items-center justify-between gap-2">
        <h3 className="m-0 text-sm font-medium text-text">{label}</h3>
        {account ? (
          <Button
            variant="outline"
            color="text"
            size="sm"
            roundedSize="full"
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
            roundedSize="full"
            label={signInButton.value}
            isLoading={status === 'loading'}
            onClick={openSignIn}
          >
            {signInButton}
          </Button>
        )}
      </div>
      {!account && status !== 'loading' && (
        <p className="m-0 text-xs text-muted-foreground">{signInDescription}</p>
      )}
      <output className="flex gap-3 text-xs leading-relaxed text-muted-foreground empty:hidden">
        {state.step === 'checking' && checking}
        {state.step === 'failed' && (
          <>
            <StatusMark status="error" />
            <span>{failed}</span>
          </>
        )}
        {state.step === 'done' && <CheckResult result={state.result} />}
      </output>
      {children}
    </div>
  );
};
