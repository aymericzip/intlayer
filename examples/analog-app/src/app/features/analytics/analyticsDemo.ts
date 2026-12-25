import {
  afterNextRender,
  ChangeDetectionStrategy,
  Component,
  computed,
  effect,
  Injector,
  inject,
  signal,
} from '@angular/core';
import { isEnabled as isAnalyticsEnabled } from '@intlayer/analytics/isEnabled';
import {
  IntlayerNodeComponent,
  useIntlayer,
  useLocale,
} from 'angular-intlayer';
import { useTracker } from 'angular-intlayer/analytics';
import { useDate } from 'angular-intlayer/format';
import { CodeBlock } from '../../components/ui/codeBlock';
import { Notice } from '../../components/ui/notice';
import { Panel } from '../../components/ui/panel';

type VisitEvent = {
  id: number;
  type: 'page_view' | 'goal';
  name: string;
  value?: number;
  date: Date;
};

type Goal = { name: 'signup' | 'download' | 'purchase'; value?: number };

const GOALS: readonly Goal[] = [
  { name: 'signup' },
  { name: 'download' },
  { name: 'purchase', value: 49 },
];

/** Automatic events, goals tracked with `useTracker`, and the visit log. */
@Component({
  selector: 'app-analytics-demo',
  imports: [CodeBlock, IntlayerNodeComponent, Notice, Panel],
  template: `
    <app-notice [tone]="isRecording() ? 'success' : 'warning'">
      <intlayer-node
        [node]="isRecording() ? content().enabled : content().disabled"
      />
      @if (sessionId(); as sessionId) {
        <span class="mt-1 block font-mono text-xs">
          <intlayer-node [node]="content().sessionId" />: {{ sessionId }}
        </span>
      }
    </app-notice>

    <div class="grid gap-4 lg:grid-cols-2">
      <app-panel [heading]="content().goalsTitle">
        <div class="flex flex-wrap gap-2">
          @for (goal of goals; track goal.name) {
            <button
              type="button"
              (click)="trackGoal(goal)"
              class="cursor-pointer rounded-lg border border-border px-3 py-2 text-sm transition-colors hover:bg-card-hover"
            >
              {{ goalLabels()[goal.name] }}
            </button>
          }
        </div>
        <pre
          appCodeBlock
          code="useTracker().track('purchase', { value: 49 });"
          class="mt-3"
        ></pre>
      </app-panel>

      <app-panel [heading]="content().logTitle">
        <ol class="max-h-72 space-y-1.5 overflow-y-auto font-mono text-xs">
          @for (event of events(); track event.id) {
            <li class="flex gap-3">
              <span class="text-neutral">
                {{ formatDate()(event.date, { timeStyle: 'medium' }) }}
              </span>
              <span
                [class]="
                  event.type === 'goal' ? 'text-accent' : 'text-foreground'
                "
              >
                {{ event.type }}
              </span>
              <span>
                {{ event.name
                }}{{
                  event.value !== undefined ? ' (' + event.value + ')' : ''
                }}
              </span>
            </li>
          }
        </ol>
      </app-panel>
    </div>
  `,
  host: { class: 'flex flex-col gap-4' },
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AnalyticsDemo {
  protected readonly content = useIntlayer('analytics-card');
  protected readonly formatDate = useDate();
  private readonly tracker = useTracker();
  private readonly locale = useLocale().locale;

  /** Analytics never records in the pre-rendered HTML: hydration shows the same. */
  protected readonly isRecording = signal(false);
  protected readonly goals = GOALS;
  protected readonly events = signal<VisitEvent[]>([]);
  /** Session id of the analytics client, loaded with the client chunk. */
  protected readonly sessionId = signal<string | undefined>(undefined);

  // Fields read by name, so the build can purge the unused ones
  protected readonly goalLabels = computed(() => {
    const { goals } = this.content();

    return {
      signup: goals.signup,
      download: goals.download,
      purchase: goals.purchase,
    };
  });

  constructor() {
    const injector = inject(Injector);

    // In the browser only: the log mirrors what the analytics provider
    // records, a page view on load and on each locale change
    afterNextRender(() => {
      effect(() => this.addEvent({ type: 'page_view', name: this.locale() }), {
        injector,
      });

      if (!isAnalyticsEnabled) return;

      this.isRecording.set(true);

      import('@intlayer/analytics')
        .then(({ getSessionId }) => this.sessionId.set(getSessionId()))
        .catch(() => {});
    });
  }

  private addEvent = (event: Omit<VisitEvent, 'id' | 'date'>) =>
    this.events.update((previousEvents) => [
      { ...event, id: previousEvents.length, date: new Date() },
      ...previousEvents,
    ]);

  protected trackGoal = (goal: Goal) => {
    this.tracker.track(goal.name, { value: goal.value });
    this.addEvent({ type: 'goal', name: goal.name, value: goal.value });
  };
}
