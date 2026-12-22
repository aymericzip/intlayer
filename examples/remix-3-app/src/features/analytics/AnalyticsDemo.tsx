import { getAnalyticsProps, useIntlayer, useLocale } from 'remix-intlayer';
import type { Handle } from 'remix/component';
import { CodeBlock } from '../../components/ui/CodeBlock';
import { Notice } from '../../components/ui/Notice';
import { VisitLog } from './public/VisitLog';

const GOALS = [
  { name: 'signup' },
  { name: 'download' },
  { name: 'purchase', value: 49 },
] as const;

/**
 * Automatic events, goals tracked with `useTracker`, and the visit log. The
 * client runs in `<IntlayerAnalytics>` of the document, with the settings
 * that `getAnalyticsProps()` reads on the server.
 */
export const AnalyticsDemo = (_handle: Handle) => () => {
  const content = useIntlayer('analytics-card');
  const { locale } = useLocale();
  const isAnalyticsEnabled = getAnalyticsProps().settings !== undefined;
  // Fields read by name, so the build can purge the unused ones
  const goalLabels = {
    signup: content.goals.signup,
    download: content.goals.download,
    purchase: content.goals.purchase,
  };

  return (
    <div class="flex flex-col gap-4">
      <Notice tone={isAnalyticsEnabled ? 'success' : 'warning'}>
        {isAnalyticsEnabled ? content.enabled : content.disabled}
      </Notice>
      <VisitLog
        locale={locale}
        goalsTitle={content.goalsTitle}
        logTitle={content.logTitle}
        goals={GOALS.map((goal) => ({
          name: goal.name,
          label: goalLabels[goal.name],
          value: 'value' in goal ? goal.value : undefined,
        }))}
      />
      <CodeBlock
        code={
          "const { track } = useTracker();\ntrack('purchase', { value: 49 });"
        }
        class="overflow-x-auto rounded-xl border border-border bg-background px-4 py-3"
      />
    </div>
  );
};
