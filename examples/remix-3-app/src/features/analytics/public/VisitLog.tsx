import { useTracker } from 'remix-intlayer/analytics';
import { clientEntry, type Handle, on } from 'remix/component';

type VisitEvent = {
  id: number;
  type: 'page_view' | 'goal';
  name: string;
  value?: number;
  time: string;
};

type VisitLogProps = {
  /** Locale of the page: a new one, after a locale switch, is a page view. */
  locale: string;
  goalsTitle: string;
  logTitle: string;
  goals: readonly { name: string; label: string; value?: number }[];
};

const PANEL_CLASS_NAME = 'rounded-xl border border-border bg-card p-4';
const PANEL_TITLE_CLASS_NAME = 'mb-3 text-xs font-medium text-neutral';

/**
 * The goal buttons and the log of the visit: page views on load and on each
 * locale switch, then the goals. Times are formatted in the browser, in the
 * time zone of the visitor.
 */
export const VisitLog = clientEntry(
  import.meta.url,
  function VisitLog(handle: Handle<VisitLogProps>) {
    const { track } = useTracker();
    let events: VisitEvent[] = [];
    let viewedLocale: string | undefined;

    const addEvent = (event: Omit<VisitEvent, 'id' | 'time'>) => {
      const time = new Intl.DateTimeFormat(handle.props.locale, {
        timeStyle: 'medium',
      }).format(new Date());

      events = [{ ...event, id: events.length, time }, ...events];
      void handle.update();
    };

    const recordPageView = () => {
      if (viewedLocale === handle.props.locale) return;

      viewedLocale = handle.props.locale;
      addEvent({ type: 'page_view', name: viewedLocale });
    };

    // After hydration, then on each render with a new locale
    handle.queueTask(recordPageView);

    return () => {
      const { goals, goalsTitle, logTitle } = handle.props;

      if (viewedLocale !== undefined && viewedLocale !== handle.props.locale) {
        handle.queueTask(recordPageView);
      }

      return (
        <div class="grid gap-4 lg:grid-cols-2">
          <div class={PANEL_CLASS_NAME}>
            <div class={PANEL_TITLE_CLASS_NAME}>{goalsTitle}</div>
            <div class="flex flex-wrap gap-2">
              {goals.map((goal) => (
                <button
                  key={goal.name}
                  type="button"
                  mix={on('click', () => {
                    // Sent by the analytics client, a no-op when it is off
                    track(goal.name, { value: goal.value });
                    addEvent({
                      type: 'goal',
                      name: goal.name,
                      value: goal.value,
                    });
                  })}
                  class="cursor-pointer rounded-lg border border-border px-3 py-2 text-sm transition-colors hover:bg-card-hover"
                >
                  {goal.label}
                </button>
              ))}
            </div>
          </div>

          <div class={PANEL_CLASS_NAME}>
            <div class={PANEL_TITLE_CLASS_NAME}>{logTitle}</div>
            <ol class="max-h-72 space-y-1.5 overflow-y-auto font-mono text-xs">
              {events.map((event) => (
                <li key={event.id} class="flex gap-3">
                  <span class="text-neutral">{event.time}</span>
                  <span
                    class={
                      event.type === 'goal' ? 'text-accent' : 'text-foreground'
                    }
                  >
                    {event.type}
                  </span>
                  <span dir="ltr">
                    {event.name}
                    {event.value !== undefined && ` (${event.value})`}
                  </span>
                </li>
              ))}
            </ol>
          </div>
        </div>
      );
    };
  }
);
