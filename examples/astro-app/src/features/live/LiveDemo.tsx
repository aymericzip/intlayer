import { type FC, useEffect, useRef, useState } from 'react';
import { useIntlayer } from 'react-intlayer';
import { useDate } from 'react-intlayer/format';
import {
  IntlayerIsland,
  type IslandProps,
} from '../../components/islands/IntlayerIsland';
import { cn } from '../../components/ui/cn';
import { StatusDot } from '../../components/ui/StatusDot';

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
const LiveDemoContent: FC = () => {
  const content = useIntlayer('live-card');
  const liveDemo = useIntlayer('live-demo');
  const formatDate = useDate();
  const isBehindLiveProxy = useIsBehindLiveProxy();
  const { changeCount, lastChangeDate } = useChangeCount(
    `${liveDemo.headline.value}${liveDemo.message.value}`
  );

  return (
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
  );
};

/** Island of the card: rendered by Astro at build time, hydrated in the browser. */
export const LiveDemo: FC<IslandProps> = ({ locale }) => (
  <IntlayerIsland locale={locale}>
    <LiveDemoContent />
  </IntlayerIsland>
);
