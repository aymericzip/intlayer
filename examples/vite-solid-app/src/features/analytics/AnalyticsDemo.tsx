import { isEnabled as isAnalyticsEnabled } from '@intlayer/analytics/isEnabled';
import { useIntlayer, useLocale } from 'solid-intlayer';
import { useTracker } from 'solid-intlayer/analytics';
import { useDate } from 'solid-intlayer/format';
import { type Component, createSignal, createEffect } from 'solid-js';
import { CodeBlock } from '../../components/ui/CodeBlock';
import { Notice } from '../../components/ui/Notice';
import { Panel } from '../../components/ui/Panel';
import { useBrowserValue } from '../../components/ui/useBrowserValue';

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

/**
 * Mirrors what the analytics provider records (page views on load and on
 * locale change) next to the goals tracked by the buttons.
 */
const useVisitEvents = () => {
  const { locale } = useLocale();
  const [events, setEvents] = createSignal<VisitEvent[]>([]);

  const addEvent = (event: Omit<VisitEvent, 'id' | 'date'>) =>
    setEvents((previousEvents) => [
      { ...event, id: previousEvents.length, date: new Date() },
      ...previousEvents,
    ]);

  createEffect(locale, (currentLocale) => {
    addEvent({ type: 'page_view', name: currentLocale });
  });

  return { events, addEvent };
};

/** Session id of the analytics client, loaded with the client chunk. */
const useAnalyticsSessionId = () => {
  const [sessionId, setSessionId] = createSignal<string>();

  createEffect(
    () => undefined,
    () => {
      if (!isAnalyticsEnabled) return;

      import('@intlayer/analytics').then(({ getSessionId }) =>
        setSessionId(getSessionId())
      );
    }
  );

  return sessionId;
};

/** Automatic events, goals tracked with `useTracker`, and the visit log. */
export const AnalyticsDemo: Component = () => {
  const content = useIntlayer('analytics-card');
  const { track } = useTracker();
  const formatDate = useDate();
  const { events, addEvent } = useVisitEvents();
  const sessionId = useAnalyticsSessionId();
  const enabled = useBrowserValue(() => isAnalyticsEnabled, false);

  const goalLabels = {
    signup: () => content.goals.signup,
    download: () => content.goals.download,
    purchase: () => content.goals.purchase,
  };

  return (
    <div class="flex flex-col gap-4">
      <Notice tone={enabled() ? 'success' : 'warning'}>
        {enabled() ? content.enabled : content.disabled}
        {sessionId() && (
          <span class="mt-1 block font-mono text-xs">
            {content.sessionId}: {sessionId()}
          </span>
        )}
      </Notice>

      <div class="grid gap-4 lg:grid-cols-2">
        <div class="flex flex-col gap-4">
          <Panel title={content.goalsTitle}>
            <div class="flex flex-wrap gap-2">
              {GOALS.map((goal) => (
                <button
                  type="button"
                  onClick={() => {
                    const value = 'value' in goal ? goal.value : undefined;

                    track(goal.name, { value });
                    addEvent({ type: 'goal', name: goal.name, value });
                  }}
                  class="cursor-pointer rounded-lg border border-border px-3 py-2 text-sm transition-colors hover:bg-card-hover"
                >
                  {goalLabels[goal.name]()}
                </button>
              ))}
            </div>
            <CodeBlock
              code={
                "const { track } = useTracker();\ntrack('purchase', { value: 49 });"
              }
              class="mt-3"
            />
          </Panel>
        </div>

        <Panel title={content.logTitle}>
          <ol class="max-h-72 space-y-1.5 overflow-y-auto font-mono text-xs">
            {events().map((event) => (
              <li class="flex gap-3">
                <span class="text-neutral">
                  {formatDate(event.date, { timeStyle: 'medium' })}
                </span>
                <span
                  class={
                    event.type === 'goal' ? 'text-accent' : 'text-foreground'
                  }
                >
                  {event.type}
                </span>
                <span>
                  {event.name}
                  {event.value !== undefined && ` (${event.value})`}
                </span>
              </li>
            ))}
          </ol>
        </Panel>
      </div>
    </div>
  );
};
