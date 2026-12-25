import { Button } from '@intlayer/design-system/button';
import { StatusMark } from '@intlayer/design-system/scan-report';
import type { FunctionComponent } from 'preact';
import { useIntlayer } from 'preact-intlayer';
import {
  type LivePathCheckOptions,
  useLivePathCheck,
} from '../../live/useLivePathCheck';
import { useLiveServer } from '../../live/useLiveServer';
import { LivePath } from './LivePath';

/**
 * Tests `intlayer live` on the inspected site: follows a check from Studio to
 * the page, then shows the flags and content changed in Studio as they arrive.
 */
export const LiveServerCheck: FunctionComponent<LivePathCheckOptions> = (
  options
) => {
  const {
    label,
    testButton,
    testAgain,
    stopButton,
    connecting,
    connected,
    changed,
    issues,
  } = useIntlayer('live-server-check');
  const { state, start, stop } = useLiveServer(
    options.tabId,
    options.liveContentURL
  );
  const pathCheck = useLivePathCheck(options);

  const isConnected = state.step === 'connected';
  const flags = isConnected ? Object.entries(state.liveState.flags ?? {}) : [];
  const issue =
    state.step === 'failed' ||
    state.step === 'notFound' ||
    state.step === 'streamBlocked'
      ? state.step
      : undefined;
  const buttonLabel = isConnected ? stopButton : issue ? testAgain : testButton;

  return (
    <div className="flex flex-col gap-3 border-t border-text/10 pt-4">
      <div className="flex items-center justify-between gap-2">
        <h3 className="m-0 text-sm font-medium text-text">{label}</h3>
        <Button
          variant="outline"
          color="text"
          size="sm"
          roundedSize="full"
          label={buttonLabel.value}
          isLoading={state.step === 'connecting'}
          onClick={() => {
            if (isConnected) {
              stop();
              return;
            }
            void pathCheck.run();
            void start();
          }}
        >
          {buttonLabel}
        </Button>
      </div>
      {pathCheck.state.step === 'done' && (
        <LivePath
          path={pathCheck.state.path}
          liveUrl={pathCheck.state.liveUrl}
          backendUrl={options.backendUrl}
        />
      )}
      <output className="flex flex-col gap-3 text-xs leading-relaxed text-muted-foreground empty:hidden">
        {state.step === 'connecting' && connecting}
        {issue && (
          <span className="flex gap-3">
            <StatusMark status={issue === 'notFound' ? 'warning' : 'error'} />
            <span>{issues[issue]}</span>
          </span>
        )}
        {isConnected && (
          <span className="flex gap-3">
            <StatusMark status="success" />
            <span>
              {connected({
                flagCount: flags.length,
                dictionaryCount: Object.keys(state.liveState.dictionaries ?? {})
                  .length,
              })}
            </span>
          </span>
        )}
        {isConnected && state.changedKeys.length > 0 && (
          <span className="flex gap-3">
            <StatusMark status="success" />
            <span className="min-w-0 wrap-break-word">
              {changed({ keys: state.changedKeys.join(', ') })}
            </span>
          </span>
        )}
      </output>
      {flags.length > 0 && (
        <dl
          className="m-0 flex max-h-48 flex-col gap-1 overflow-y-auto text-xs"
          dir="ltr"
        >
          {flags.map(([key, value]) => (
            <div key={key} className="flex justify-between gap-3">
              <dt className="min-w-0 truncate text-muted-foreground">{key}</dt>
              <dd className="m-0 max-w-1/2 truncate font-mono text-text">
                {JSON.stringify(value)}
              </dd>
            </div>
          ))}
        </dl>
      )}
    </div>
  );
};
