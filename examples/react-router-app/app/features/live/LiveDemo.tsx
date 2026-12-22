import { type FC, useEffect, useRef, useState } from 'react';
import { useIntlayer } from 'react-intlayer';
import { useDate } from 'react-intlayer/format';
import { cn } from '../../components/ui/cn';
import { Panel } from '../../components/ui/Panel';
import { SetupSteps } from '../../components/ui/SetupSteps';
import { StatusDot } from '../../components/ui/StatusDot';

/** What intlayer.config.ts needs for Live Content. */
const LIVE_CONFIG_SNIPPET = `auth: {
  clientId: process.env.INTLAYER_CLIENT_ID,
  clientSecret: process.env.INTLAYER_CLIENT_SECRET,
},
liveContent: { enabled: true },`;

/**
 * The `start:live` script of package.json: the proxy on 3001, the production
 * server (`server.ts`) on 4173, the `PORT` it receives.
 */
const LIVE_START_COMMAND = `bun run build
intlayer live 3001:4173 \\
  --with 'NODE_ENV=production node server.ts'`;

/** Route served by `intlayer live` next to the app. */
const LIVE_STATE_URL = '/_intlayer/state';

/** Whether the page is served by the `intlayer live` proxy. */
const useIsBehindLiveProxy = (): boolean => {
  const [isBehindLiveProxy, setIsBehindLiveProxy] = useState(false);

  useEffect(() => {
    const abortController = new AbortController();

    fetch(LIVE_STATE_URL, { signal: abortController.signal })
      .then((response) => {
        setIsBehindLiveProxy(
          response.ok &&
            Boolean(response.headers.get('content-type')?.includes('json'))
        );
        // Only the headers matter: an unread body keeps the connection open
        void response.body?.cancel();
      })
      .catch(() => setIsBehindLiveProxy(false));

    return () => abortController.abort();
  }, []);

  return isBehindLiveProxy;
};

/** Counts the times `value` changes after the first render. */
const useChangeCount = (value: string) => {
  const [changeCount, setChangeCount] = useState(0);
  const [lastChangeDate, setLastChangeDate] = useState<Date>();
  const previousValue = useRef(value);

  useEffect(() => {
    if (previousValue.current === value) return;

    previousValue.current = value;
    setChangeCount((count) => count + 1);
    setLastChangeDate(new Date());
  }, [value]);

  return { changeCount, lastChangeDate };
};

/** Shows the `live-demo` dictionary and flashes when Studio updates it. */
export const LiveDemo: FC = () => {
  const content = useIntlayer('live-card');
  const liveDemo = useIntlayer('live-demo');
  const formatDate = useDate();
  const isBehindLiveProxy = useIsBehindLiveProxy();
  const { changeCount, lastChangeDate } = useChangeCount(
    `${liveDemo.headline.value}${liveDemo.message.value}`
  );

  return (
    <div className="grid gap-4 lg:grid-cols-2">
      <div className="flex flex-col gap-3">
        <div className="flex items-center gap-2 text-sm">
          <StatusDot isActive={isBehindLiveProxy} />
          {isBehindLiveProxy ? content.connected : content.disconnected}
        </div>
        <div
          // A new key replays the flash animation on every update
          key={changeCount}
          className={cn(
            'rounded-xl border border-border bg-card p-6',
            changeCount > 0 && 'animate-flash'
          )}
        >
          <div className="text-xl font-medium">{liveDemo.headline}</div>
          <p className="mt-2 text-sm text-neutral">{liveDemo.message}</p>
        </div>
        <div className="text-xs text-neutral">
          {content.updates(changeCount)}
          {lastChangeDate &&
            `, ${
              content.lastUpdate({
                time: formatDate(lastChangeDate, { timeStyle: 'medium' }),
              }).value
            }`}
        </div>
      </div>

      <Panel title={content.setup.title}>
        <SetupSteps
          steps={[
            {
              id: 'enable',
              label: content.setup.enable,
              code: LIVE_CONFIG_SNIPPET,
              language: 'typescript',
            },
            {
              id: 'start',
              label: content.setup.start,
              code: LIVE_START_COMMAND,
              language: 'shellscript',
            },
            { id: 'open', label: content.setup.open },
          ]}
        />
      </Panel>
    </div>
  );
};
