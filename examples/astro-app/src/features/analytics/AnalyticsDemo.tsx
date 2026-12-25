import { isEnabled as isAnalyticsEnabled } from '@intlayer/analytics/isEnabled';
import { type FC, useEffect, useRef, useState } from 'react';
import { useIntlayer, useLocale } from 'react-intlayer';
import { useTracker } from 'react-intlayer/analytics';
import { useDate } from 'react-intlayer/format';
import {
  IntlayerIsland,
  type IslandProps,
} from '../../components/islands/IntlayerIsland';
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
  const [events, setEvents] = useState<VisitEvent[]>([]);
  const lastViewedLocale = useRef<string>(undefined);

  const addEvent = (event: Omit<VisitEvent, 'id' | 'date'>) =>
    setEvents((previousEvents) => [
      { ...event, id: previousEvents.length, date: new Date() },
      ...previousEvents,
    ]);

  useEffect(() => {
    // Strict mode runs effects twice: record each locale once
    if (lastViewedLocale.current === locale) return;

    lastViewedLocale.current = locale;
    addEvent({ type: 'page_view', name: locale });
  }, [locale]);

  return { events, addEvent };
};

/** Session id of the analytics client, loaded with the client chunk. */
const useAnalyticsSessionId = () => {
  const [sessionId, setSessionId] = useState<string>();

  useEffect(() => {
    if (!isAnalyticsEnabled) return;

    import('@intlayer/analytics').then(({ getSessionId }) =>
      setSessionId(getSessionId())
    );
  }, []);

  return sessionId;
};

/** Automatic events, goals tracked with `useTracker`, and the visit log. */
const AnalyticsDemoContent: FC = () => {
  const content = useIntlayer('analytics-card');
  const { track } = useTracker();
  const formatDate = useDate();
  const { events, addEvent } = useVisitEvents();
  const sessionId = useAnalyticsSessionId();
  // Analytics never records in the pre-rendered HTML: hydration shows the same
  const isRecording = useBrowserValue(() => isAnalyticsEnabled, false);

  const goalLabels = {
    signup: content.goals.signup,
    download: content.goals.download,
    purchase: content.goals.purchase,
  };

  return (
    <div className="flex flex-col gap-4">
      <Notice tone={isRecording ? 'success' : 'warning'}>
        {isRecording ? content.enabled : content.disabled}
        {sessionId && (
          <span className="mt-1 block font-mono text-xs">
            {content.sessionId}: {sessionId}
          </span>
        )}
      </Notice>

      <div className="grid gap-4 lg:grid-cols-2">
        <div className="flex flex-col gap-4">
          <Panel title={content.goalsTitle}>
            <div className="flex flex-wrap gap-2">
              {GOALS.map((goal) => (
                <button
                  key={goal.name}
                  type="button"
                  onClick={() => {
                    const value = 'value' in goal ? goal.value : undefined;

                    track(goal.name, { value });
                    addEvent({ type: 'goal', name: goal.name, value });
                  }}
                  className="cursor-pointer rounded-lg border border-border px-3 py-2 text-sm transition-colors hover:bg-card-hover"
                >
                  {goalLabels[goal.name]}
                </button>
              ))}
            </div>
            <CodeBlock
              code={
                "const { track } = useTracker();\ntrack('purchase', { value: 49 });"
              }
              className="mt-3"
            />
          </Panel>
        </div>

        <Panel title={content.logTitle}>
          <ol className="max-h-72 space-y-1.5 overflow-y-auto font-mono text-xs">
            {events.map((event) => (
              <li key={event.id} className="flex gap-3">
                <span className="text-neutral">
                  {formatDate(event.date, { timeStyle: 'medium' })}
                </span>
                <span
                  className={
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

/** Island of the card: rendered by Astro at build time, hydrated in the browser. */
export const AnalyticsDemo: FC<IslandProps> = ({ locale }) => (
  <IntlayerIsland locale={locale}>
    <AnalyticsDemoContent />
  </IntlayerIsland>
);
