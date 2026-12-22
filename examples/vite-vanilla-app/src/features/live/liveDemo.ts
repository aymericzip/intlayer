import { useIntlayer } from 'vanilla-intlayer';
import { useDate } from 'vanilla-intlayer/format';
import { defineRegion } from '../../components/ui/dom';
import { cn, html, type SafeHtml } from '../../components/ui/html';
import { panel } from '../../components/ui/panel';
import { setupSteps } from '../../components/ui/setupSteps';
import { statusDot } from '../../components/ui/statusDot';

/** What intlayer.config.ts needs for Live Content. */
const LIVE_CONFIG_SNIPPET = `auth: {
  clientId: process.env.INTLAYER_CLIENT_ID,
  clientSecret: process.env.INTLAYER_CLIENT_SECRET,
},
liveContent: { enabled: true },`;

/** The `start` script of package.json: the proxy on 3008, Vite on 4008. */
const LIVE_START_COMMAND = `bun run build
intlayer live 3008:4008 \\
  --with 'vite preview --port 4008 --strictPort'`;

/** Route served by `intlayer live` next to the app. */
const LIVE_STATE_URL = '/_intlayer/state';

const state = {
  /** Whether the page is served by the `intlayer live` proxy. */
  isBehindLiveProxy: false,
  /** Times the `live-demo` content changed since the page loaded. */
  changeCount: 0,
  lastChangeDate: undefined as Date | undefined,
  /** Change count of the last flash, so a new render does not replay it. */
  flashedChangeCount: 0,
};

const statusRegion = defineRegion(
  'live-status',
  () => {
    const content = useIntlayer('live-card');

    return html`${statusDot(state.isBehindLiveProxy)}
    ${state.isBehindLiveProxy ? content.connected : content.disconnected}`;
  },
  { className: 'flex items-center gap-2 text-sm' }
);

/** Shows the `live-demo` dictionary and flashes when Studio updates it. */
export const renderLiveDemo = (): SafeHtml => {
  const content = useIntlayer('live-card');
  const liveDemo = useIntlayer('live-demo');
  const formatDate = useDate();
  const hasNewChange = state.changeCount > state.flashedChangeCount;

  state.flashedChangeCount = state.changeCount;

  return html`<div class="grid gap-4 lg:grid-cols-2">
    <div class="flex flex-col gap-3">
      ${statusRegion.render()}
      <div
        class="${cn('rounded-xl border border-border bg-card p-6', hasNewChange && 'animate-flash')}"
      >
        <div class="text-xl font-medium">${liveDemo.headline}</div>
        <p class="mt-2 text-sm text-neutral">${liveDemo.message}</p>
      </div>
      <div class="text-xs text-neutral">
        ${content.updates(state.changeCount)}${
          state.lastChangeDate
            ? `, ${content.lastUpdate({ time: formatDate(state.lastChangeDate, { timeStyle: 'medium' }) }).value}`
            : ''
        }
      </div>
    </div>

    ${panel({
      title: content.setup.title,
      content: setupSteps([
        {
          label: content.setup.enable,
          code: LIVE_CONFIG_SNIPPET,
          language: 'typescript',
        },
        {
          label: content.setup.start,
          code: LIVE_START_COMMAND,
          language: 'shellscript',
        },
        { label: content.setup.open },
      ]),
    })}
  </div>`;
};

/** Text compared between two updates of `live-demo`. */
const readLiveText = (): string => {
  const { headline, message } = useIntlayer('live-demo');

  return `${headline.value}${message.value}`;
};

let isMounted = false;

/**
 * Checks the proxy, and counts the updates of `live-demo`: `.onChange` fires
 * when the locale changes or when Studio pushes new content. The page renders
 * again after it (see `main.ts`). Runs once: `.onChange` has no unsubscribe.
 */
export const mountLiveDemo = (): void => {
  if (isMounted) return;
  isMounted = true;

  fetch(LIVE_STATE_URL)
    .then((response) => {
      state.isBehindLiveProxy =
        response.ok &&
        Boolean(response.headers.get('content-type')?.includes('json'));
      // Only the headers matter: an unread body keeps the connection open
      void response.body?.cancel();
      statusRegion.refresh();
    })
    .catch(() => {});

  let previousText = readLiveText();

  useIntlayer('live-demo').onChange(() => {
    const text = readLiveText();

    if (text === previousText) return;

    previousText = text;
    state.changeCount += 1;
    state.lastChangeDate = new Date();
  });
};
