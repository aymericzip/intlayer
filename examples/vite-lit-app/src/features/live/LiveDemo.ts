import { html, nothing, type PropertyValues, type TemplateResult } from 'lit';
import { useIntlayer } from 'lit-intlayer';
import { useDate } from 'lit-intlayer/format';
import { customElement, state } from 'lit/decorators.js';
import { keyed } from 'lit/directives/keyed.js';
import { cn } from '../../components/ui/cn';
import { panel } from '../../components/ui/Panel';
import { setupSteps } from '../../components/ui/SetupSteps';
import { ShowcaseElement } from '../../components/ui/ShowcaseElement';
import { statusDot } from '../../components/ui/StatusDot';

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

/** Shows the `live-demo` dictionary and flashes when Studio updates it. */
@customElement('live-demo')
export class LiveDemo extends ShowcaseElement {
  private readonly content = useIntlayer('live-card').observe(this);

  private readonly liveDemo = useIntlayer('live-demo').observe(this);

  private readonly formatDate = useDate(this);

  /** Whether the page is served by the `intlayer live` proxy. */
  @state() private isBehindLiveProxy = false;

  @state() private changeCount = 0;

  @state() private lastChangeDate?: Date;

  private shownContent?: string;

  private abortController?: AbortController;

  override connectedCallback(): void {
    super.connectedCallback();
    if (this.hasAttribute('defer-hydration')) return;

    this.abortController = new AbortController();
    fetch(LIVE_STATE_URL, { signal: this.abortController.signal })
      .then((response) => {
        this.isBehindLiveProxy =
          response.ok &&
          Boolean(response.headers.get('content-type')?.includes('json'));
        // Only the headers matter: an unread body keeps the connection open
        void response.body?.cancel();
      })
      .catch(() => {
        this.isBehindLiveProxy = false;
      });
  }

  override disconnectedCallback(): void {
    super.disconnectedCallback();
    this.abortController?.abort();
  }

  /** Counts the times the content changes after the first render. */
  protected override willUpdate(changedProperties: PropertyValues): void {
    super.willUpdate(changedProperties);
    const shownContent = `${this.liveDemo.headline.value}${this.liveDemo.message.value}`;

    if (this.shownContent !== undefined && this.shownContent !== shownContent) {
      this.changeCount += 1;
      this.lastChangeDate = new Date();
    }
    this.shownContent = shownContent;
  }

  protected override render(): TemplateResult {
    const { content, liveDemo, changeCount, lastChangeDate } = this;

    return html`<div class="grid gap-4 lg:grid-cols-2">
      <div class="flex flex-col gap-3">
        <div class="flex items-center gap-2 text-sm">
          ${statusDot(this.isBehindLiveProxy)}
          ${this.isBehindLiveProxy ? content.connected : content.disconnected}
        </div>
        ${
          // A new key replays the flash animation on every update
          keyed(
            changeCount,
            html`<div
              class=${cn(
                'rounded-xl border border-border bg-card p-6',
                changeCount > 0 && 'animate-flash'
              )}
            >
              <div class="text-xl font-medium">${liveDemo.headline}</div>
              <p class="mt-2 text-sm text-neutral">${liveDemo.message}</p>
            </div>`
          )
        }
        <div class="text-xs text-neutral">
          ${content.updates(changeCount)}${
            lastChangeDate
              ? `, ${
                  content.lastUpdate({
                    time: this.formatDate.value(lastChangeDate, {
                      timeStyle: 'medium',
                    }),
                  }).value
                }`
              : nothing
          }
        </div>
      </div>

      ${panel(
        { title: content.setup.title },
        setupSteps([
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
        ])
      )}
    </div>`;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'live-demo': LiveDemo;
  }
}
