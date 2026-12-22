import type { FunctionComponent } from 'preact';
import { useIntlayer } from 'preact-intlayer';
import { useDate } from 'preact-intlayer/format';
import { useEffect, useState } from 'preact/hooks';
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

/** The `start` script of package.json: the proxy on 3001, Vite on 4173. */
const LIVE_START_COMMAND = `bun run build
intlayer live 3001:4173 \\
  --with 'vite preview --port 4173 --strictPort'`;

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
  const [previousValue, setPreviousValue] = useState(value);

  // Compared during render: the count is up to date in the same render
  if (previousValue !== value) {
    setPreviousValue(value);
    setChangeCount((count) => count + 1);
  }

  useEffect(() => {
    if (changeCount > 0) setLastChangeDate(new Date());
  }, [changeCount]);

  return { changeCount, lastChangeDate };
};

/** Shows the `live-demo` dictionary and flashes when Studio updates it. */
export const LiveDemo: FunctionComponent = () => {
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
