import { readInternalLiveSyncURL } from '@intlayer/core/live';
import { useIntlayer, useLocale } from 'remix-intlayer';
import type { Handle } from 'remix/component';
import { Panel } from '../../components/ui/Panel';
import { cn } from '../../components/ui/public/cn';
import { SetupSteps } from '../../components/ui/SetupSteps';
import { routes } from '../../routes';
import { getDemoFrameUrl } from '../../utils/demoFrameUrl';
import { LiveMonitor } from './public/LiveMonitor';

/** What intlayer.config.ts needs for Live Content. */
const LIVE_CONFIG_SNIPPET = `auth: {
  clientId: process.env.INTLAYER_CLIENT_ID,
  clientSecret: process.env.INTLAYER_CLIENT_SECRET,
},
liveContent: { enabled: true },`;

/** The `start:live` script of package.json: the proxy on 3207, Remix on 4207. */
const LIVE_START_COMMAND = `bun run build
intlayer live 3207:4207 \\
  --with 'PORT=4207 bun run start'`;

/** Shows the `live-demo` dictionary, read again on each Studio update. */
export const LiveDemo = (_handle: Handle) => () => {
  const content = useIntlayer('live-card');
  const { locale } = useLocale();

  return (
    <div class="grid gap-4 lg:grid-cols-2">
      <LiveMonitor
        contentUrl={getDemoFrameUrl(routes.demos.live.href())}
        locale={locale}
        // `intlayer live` hands its URL to the app it starts
        isBehindLiveProxy={Boolean(readInternalLiveSyncURL())}
        connectedLabel={content.connected}
        disconnectedLabel={content.disconnected}
      />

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

type LiveContentProps = {
  /** Updates received so far: the frame flashes from the first one. */
  revision: number;
  /** Time of the last update, formatted by the browser. */
  lastUpdateTime: string;
};

/** The `live-demo` dictionary, rendered by the `/demos/live` route. */
export const LiveContent = (handle: Handle<LiveContentProps>) => () => {
  const content = useIntlayer('live-card');
  const liveDemo = useIntlayer('live-demo');
  const { revision, lastUpdateTime } = handle.props;

  return (
    <div class="flex flex-col gap-3">
      <div
        class={cn(
          'rounded-xl border border-border bg-card p-6',
          revision > 0 && 'animate-flash'
        )}
      >
        <div class="text-xl font-medium">{liveDemo.headline}</div>
        <p class="mt-2 text-sm text-neutral">{liveDemo.message}</p>
      </div>
      <div class="text-xs text-neutral">
        {content.updates(revision)}
        {lastUpdateTime && `, ${content.lastUpdate({ time: lastUpdateTime })}`}
      </div>
    </div>
  );
};
