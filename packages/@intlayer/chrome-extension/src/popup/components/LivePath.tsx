import { StatusMark } from '@intlayer/design-system/scan-report';
import type { FunctionComponent } from 'preact';
import { useIntlayer } from 'preact-intlayer';
import type { LivePathStep } from '../../live/getLivePathSteps';

/** Links a change goes through, from Studio to the page, each with its state. */
export const LivePath: FunctionComponent<{
  path: LivePathStep[];
  liveUrl: string;
  backendUrl: string;
}> = ({ path, liveUrl, backendUrl }) => {
  const { livePath } = useIntlayer('site-features');

  const getMessage = (result: LivePathStep['result']) => {
    if (result === 'studioDisconnected')
      return livePath[result]({ backendUrl });
    if (result === 'pageBlocked' || result === 'localUrl') {
      return livePath[result]({ liveUrl });
    }

    return livePath[result];
  };

  return (
    <ol className="m-0 flex list-none flex-col gap-3 p-0 text-xs leading-relaxed text-muted-foreground">
      {path.map(({ link, status, result }) => (
        <li key={link} className="flex gap-3">
          <StatusMark status={status} />
          <span className="min-w-0 wrap-break-word">{getMessage(result)}</span>
        </li>
      ))}
    </ol>
  );
};
