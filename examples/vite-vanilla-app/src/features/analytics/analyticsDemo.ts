import { useIntlayer } from 'vanilla-intlayer';
import { useDate } from 'vanilla-intlayer/format';
import {
  type AnalyticsEvent,
  isAnalyticsEnabled,
  onAnalyticsEvent,
  startAnalytics,
  track,
} from '../../analytics';
import { codeBlock } from '../../components/ui/codeBlock';
import { defineAction, defineRegion } from '../../components/ui/dom';
import {
  cn,
  type HtmlValue,
  html,
  type SafeHtml,
} from '../../components/ui/html';
import { notice } from '../../components/ui/notice';
import { panel } from '../../components/ui/panel';

const GOALS = [
  { name: 'signup' },
  { name: 'download' },
  { name: 'purchase', value: 49 },
] as const;

type GoalName = (typeof GOALS)[number]['name'];

type LoggedEvent = AnalyticsEvent & { date: Date };

const state = {
  /** Page views and goals of the visit, newest first. */
  events: [] as LoggedEvent[],
  sessionId: undefined as string | undefined,
};

const statusRegion = defineRegion('analytics-status', () => {
  const content = useIntlayer('analytics-card');

  return notice(
    html`${isAnalyticsEnabled ? content.enabled : content.disabled}
    ${state.sessionId ? html`<span class="mt-1 block font-mono text-xs">${content.sessionId}: ${state.sessionId}</span>` : ''}`,
    isAnalyticsEnabled ? 'success' : 'warning'
  );
});

/** Mirrors what the client records: page views on load and on locale change. */
const logRegion = defineRegion('analytics-log', () => {
  const formatDate = useDate();

  return html`<ol
    class="max-h-72 space-y-1.5 overflow-y-auto font-mono text-xs"
  >
    ${state.events.map(
      (event) =>
        html`<li class="flex gap-3">
          <span class="text-neutral"
            >${formatDate(event.date, { timeStyle: 'medium' })}</span
          >
          <span
            class="${cn(event.type === 'goal' ? 'text-accent' : 'text-foreground')}"
            >${event.type}</span
          >
          <span
            >${event.type === 'goal' ? event.goal : event.locale}${event.type === 'goal' && event.value !== undefined ? ` (${event.value})` : ''}</span
          >
        </li>`
    )}
  </ol>`;
});

const GOAL_ACTION = defineAction('analytics:goal', (button) => {
  const goal = GOALS.find(({ name }) => name === button.dataset.goal);

  if (!goal) return;

  track(goal.name, { value: 'value' in goal ? goal.value : undefined });
});

/** Automatic events, goals tracked with `track()`, and the visit log. */
export const renderAnalyticsDemo = (): SafeHtml => {
  const content = useIntlayer('analytics-card');
  const goalLabels: Record<GoalName, HtmlValue> = {
    signup: content.goals.signup,
    download: content.goals.download,
    purchase: content.goals.purchase,
  };

  return html`<div class="flex flex-col gap-4">
    ${statusRegion.render()}
    <div class="grid gap-4 lg:grid-cols-2">
      ${panel({
        title: content.goalsTitle,
        content: html`<div class="flex flex-wrap gap-2">
            ${GOALS.map(
              (goal) =>
                html`<button
                  type="button"
                  data-click="${GOAL_ACTION}"
                  data-goal="${goal.name}"
                  class="cursor-pointer rounded-lg border border-border px-3 py-2 text-sm transition-colors hover:bg-card-hover"
                >
                  ${goalLabels[goal.name]}
                </button>`
            )}
          </div>
          ${codeBlock({
            code: "import { useTracker } from 'vanilla-intlayer/analytics';\n\nconst { track } = useTracker();\ntrack('purchase', { value: 49 });",
            className: 'mt-3 wrap-break-word whitespace-pre-wrap',
          })}`,
      })}
      ${panel({ title: content.logTitle, content: logRegion.render() })}
    </div>
  </div>`;
};

let isMounted = false;

/** Fills the visit log; `installIntlayer` started the analytics client. */
export const mountAnalyticsDemo = (): void => {
  if (isMounted) return;
  isMounted = true;

  onAnalyticsEvent((event) => {
    state.events = [{ ...event, date: new Date() }, ...state.events];
    logRegion.refresh();
  });

  startAnalytics().then((sessionId) => {
    state.sessionId = sessionId;
    statusRegion.refresh();
  });
};
