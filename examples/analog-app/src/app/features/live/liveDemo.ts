import {
  afterNextRender,
  ChangeDetectionStrategy,
  Component,
  computed,
  DestroyRef,
  effect,
  inject,
  signal,
} from '@angular/core';
import { IntlayerNodeComponent, useIntlayer } from 'angular-intlayer';
import { useDate } from 'angular-intlayer/format';
import { Panel } from '../../components/ui/panel';
import { SetupSteps } from '../../components/ui/setupSteps';

/** What intlayer.config.ts needs for Live Content. */
const LIVE_CONFIG_SNIPPET = `auth: {
  clientId: process.env.INTLAYER_CLIENT_ID,
  clientSecret: process.env.INTLAYER_CLIENT_SECRET,
},
liveContent: { enabled: true },`;

/** The `start` script of package.json: the proxy on 3004, the built Nitro server on 4204. */
const LIVE_START_COMMAND = `bun run build
intlayer live 3004:4204 \\
  --with 'PORT=4204 node dist/analog/server/index.mjs'`;

/** Route served by `intlayer live` next to the app. */
const LIVE_STATE_URL = '/_intlayer/state';

/**
 * Whether the page is served by the `intlayer live` proxy. Call it in a
 * constructor or a field initializer.
 */
const injectIsBehindLiveProxy = () => {
  const isBehindLiveProxy = signal(false);
  const destroyRef = inject(DestroyRef);

  afterNextRender(() => {
    const abortController = new AbortController();

    fetch(LIVE_STATE_URL, { signal: abortController.signal })
      .then((response) => {
        isBehindLiveProxy.set(
          response.ok &&
            Boolean(response.headers.get('content-type')?.includes('json'))
        );
        // Only the headers matter: an unread body keeps the connection open
        void response.body?.cancel();
      })
      .catch(() => isBehindLiveProxy.set(false));

    destroyRef.onDestroy(() => abortController.abort());
  });

  return isBehindLiveProxy.asReadonly();
};

/** Shows the `live-demo` dictionary and flashes when Studio updates it. */
@Component({
  selector: 'app-live-demo',
  imports: [IntlayerNodeComponent, Panel, SetupSteps],
  template: `
    <div class="flex flex-col gap-3">
      <div class="flex items-center gap-2 text-sm">
        <span
          aria-hidden="true"
          class="inline-block size-2 shrink-0 rounded-full"
          [class]="isBehindLiveProxy() ? 'bg-success' : 'bg-neutral/50'"
        ></span>
        <intlayer-node
          [node]="
            isBehindLiveProxy() ? content().connected : content().disconnected
          "
        />
      </div>
      <!-- A new element per update replays the flash animation -->
      @for (changeIndex of [changeCount()]; track changeIndex) {
        <div
          class="rounded-xl border border-border bg-card p-6"
          [class.animate-flash]="changeIndex > 0"
        >
          <div class="text-xl font-medium">
            <intlayer-node [node]="liveDemo().headline" />
          </div>
          <p class="mt-2 text-sm text-neutral">
            <intlayer-node [node]="liveDemo().message" />
          </p>
        </div>
      }
      <div class="text-xs text-neutral">
        <intlayer-node [node]="content().updates(changeCount())" />{{
          lastUpdate()
        }}
      </div>
    </div>

    <app-panel [heading]="content().setup.title">
      <app-setup-steps [steps]="setupSteps()" />
    </app-panel>
  `,
  host: { class: 'grid gap-4 lg:grid-cols-2' },
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class LiveDemo {
  protected readonly content = useIntlayer('live-card');
  protected readonly liveDemo = useIntlayer('live-demo');
  private readonly formatDate = useDate();
  protected readonly isBehindLiveProxy = injectIsBehindLiveProxy();

  protected readonly changeCount = signal(0);
  private readonly lastChangeDate = signal<Date | undefined>(undefined);

  protected readonly lastUpdate = computed(() => {
    const lastChangeDate = this.lastChangeDate();

    if (!lastChangeDate) return '';

    const time = this.formatDate()(lastChangeDate, { timeStyle: 'medium' });

    return `, ${this.content().lastUpdate({ time })}`;
  });

  protected readonly setupSteps = computed(() => {
    const { setup } = this.content();

    return [
      {
        id: 'enable',
        label: setup.enable,
        code: LIVE_CONFIG_SNIPPET,
        language: 'typescript' as const,
      },
      {
        id: 'start',
        label: setup.start,
        code: LIVE_START_COMMAND,
        language: 'shellscript' as const,
      },
      { id: 'open', label: setup.open },
    ];
  });

  constructor() {
    const liveText = computed(
      () => `${this.liveDemo().headline.value}${this.liveDemo().message.value}`
    );
    let previousText = liveText();

    // Counts the times Studio changes the text after the first render
    effect(() => {
      const text = liveText();

      if (text === previousText) return;

      previousText = text;
      this.changeCount.update((count) => count + 1);
      this.lastChangeDate.set(new Date());
    });
  }
}
