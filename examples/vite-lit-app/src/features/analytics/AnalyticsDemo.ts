import { isEnabled as isAnalyticsEnabled } from '@intlayer/analytics/isEnabled';
import { html, isServer, nothing, type TemplateResult } from 'lit';
import { useIntlayer, useLocale } from 'lit-intlayer';
import { useTracker } from 'lit-intlayer/analytics';
import { useDate } from 'lit-intlayer/format';
import { customElement, state } from 'lit/decorators.js';
import { repeat } from 'lit/directives/repeat.js';
import '../../components/ui/CodeBlock';
import { notice } from '../../components/ui/Notice';
import { panel } from '../../components/ui/Panel';
import { ShowcaseElement } from '../../components/ui/ShowcaseElement';

type VisitEvent = {
  id: number;
  type: 'page_view' | 'goal';
  name: string;
  value?: number;
  date: Date;
};

const GOALS = [
  { name: 'signup' },
  { name: 'download' },
  { name: 'purchase', value: 49 },
] as const;

/** Automatic events, goals tracked with `useTracker`, and the visit log. */
@customElement('analytics-demo')
export class AnalyticsDemo extends ShowcaseElement {
  private readonly content = useIntlayer('analytics-card').observe(this);

  private readonly locale = useLocale(this);

  private readonly formatDate = useDate(this);

  private readonly tracker = useTracker();

  /**
   * Mirrors what the analytics client records (page views on load and on
   * locale change) next to the goals tracked by the buttons.
   */
  @state() private events: VisitEvent[] = [];

  /** Session id of the analytics client, loaded with the client chunk. */
  @state() private sessionId?: string;

  /** Analytics never records in the pre-rendered HTML: hydration shows the same. */
  @state() private isRecording = false;

  private lastViewedLocale?: string;

  override connectedCallback(): void {
    super.connectedCallback();
    if (!isAnalyticsEnabled || this.hasAttribute('defer-hydration')) return;

    import('@intlayer/analytics')
      .then(({ getSessionId }) => {
        this.sessionId = getSessionId();
      })
      .catch(() => {});
  }

  protected override firstUpdated(): void {
    this.isRecording = isAnalyticsEnabled;
  }

  private addEvent(event: Omit<VisitEvent, 'id' | 'date'>): void {
    this.events = [
      { ...event, id: this.events.length, date: new Date() },
      ...this.events,
    ];
  }

  protected override willUpdate(): void {
    const { locale } = this.locale;

    // Browser only: the log starts with the visit
    if (isServer || this.lastViewedLocale === locale) return;

    this.lastViewedLocale = locale;
    this.addEvent({ type: 'page_view', name: locale });
  }

  protected override render(): TemplateResult {
    const { content } = this;
    // Fields read by name, so the build can purge the unused ones
    const goalLabels = {
      signup: content.goals.signup,
      download: content.goals.download,
      purchase: content.goals.purchase,
    };

    return html`<div class="flex flex-col gap-4">
      ${notice(
        this.isRecording ? 'success' : 'warning',
        html`${this.isRecording ? content.enabled : content.disabled}
        ${
          this.sessionId
            ? html`<span class="mt-1 block font-mono text-xs"
                >${content.sessionId}: ${this.sessionId}</span
              >`
            : nothing
        }`
      )}

      <div class="grid gap-4 lg:grid-cols-2">
        ${panel(
          { title: content.goalsTitle },
          html`<div class="flex flex-wrap gap-2">
              ${GOALS.map(
                (goal) =>
                  html`<button
                    type="button"
                    @click=${() => {
                      const value = 'value' in goal ? goal.value : undefined;

                      this.tracker.track(goal.name, { value });
                      this.addEvent({ type: 'goal', name: goal.name, value });
                    }}
                    class="cursor-pointer rounded-lg border border-border px-3 py-2 text-sm transition-colors hover:bg-card-hover"
                  >
                    ${goalLabels[goal.name]}
                  </button>`
              )}
            </div>
            <code-block
              .code=${"const { track } = useTracker();\ntrack('purchase', { value: 49 });"}
              blockClass="mt-3 block"
            ></code-block>`
        )}
        ${panel(
          { title: content.logTitle },
          html`<ol
            class="max-h-72 space-y-1.5 overflow-y-auto font-mono text-xs"
          >
            ${repeat(
              this.events,
              (event) => event.id,
              (event) =>
                html`<li class="flex gap-3">
                  <span class="text-neutral"
                    >${this.formatDate.value(event.date, {
                      timeStyle: 'medium',
                    })}</span
                  >
                  <span
                    class=${
                      event.type === 'goal' ? 'text-accent' : 'text-foreground'
                    }
                    >${event.type}</span
                  >
                  <span
                    >${event.name}${
                      event.value === undefined ? nothing : ` (${event.value})`
                    }</span
                  >
                </li>`
            )}
          </ol>`
        )}
      </div>
    </div>`;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'analytics-demo': AnalyticsDemo;
  }
}
