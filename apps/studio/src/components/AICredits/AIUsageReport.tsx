import type { AIUsageScope } from '@intlayer/backend-contract/ai';
import { AnimatedNumber } from '@intlayer/design-system/animated-number';
import { useGetAIUsage, useSession } from '@intlayer/design-system/api';
import { SwitchSelector } from '@intlayer/design-system/switch-selector';
import { type FC, type ReactNode, useState } from 'react';
import { useIntlayer } from 'react-intlayer';
import { SettingsHeader } from '#components/Dashboard/SettingsSectionLayout/SettingsHeader';
import { isSettingsAdmin } from '#components/Dashboard/SettingsSectionLayout/settingsSections';
import { EmptyState } from '#components/EmptyState/EmptyState';
import { IS_SELF_HOSTED } from '#utils/selfHosted';
import { AIUsageReportSkeleton } from './AICreditSkeletons';
import { AIUsageBreakdown } from './AIUsageBreakdown';
import { AIUsageChart } from './AIUsageChart';

/** Selectable lengths of the report, in days. */
const USAGE_RANGES = [7, 30, 90] as const;

type UsageRange = (typeof USAGE_RANGES)[number];

const FIGURE_FORMAT = { maximumFractionDigits: 2 } as const;

const DEFAULT_USAGE_RANGE: UsageRange = 30;

/**
 * AI usage of the session project per day, then per feature, model, access key
 * and member. Organization admins can widen it to their organization.
 */
export const AIUsageReport: FC = () => {
  const {
    title,
    scopes,
    ranges,
    totalCredits,
    totalTokens,
    totalRequests,
    noUsage,
  } = useIntlayer('ai-usage-report');
  const { session } = useSession();
  const [scope, setScope] = useState<AIUsageScope>('project');
  const [usageRange, setUsageRange] = useState<UsageRange>(DEFAULT_USAGE_RANGE);
  const { data: reportResponse, isPending } = useGetAIUsage({
    days: String(usageRange),
    scope,
  });

  const report = reportResponse?.data;
  const days = report?.days ?? [];
  const hasUsage = days.some((day) => day.requestCount > 0);
  const isOrganizationAdmin = isSettingsAdmin('organization', session?.roles);

  const rangeLabels: Record<UsageRange, ReactNode> = {
    7: ranges.last7Days,
    30: ranges.last30Days,
    90: ranges.last90Days,
  };

  const figures = [
    // Self-hosted instances have no credits
    ...(IS_SELF_HOSTED
      ? []
      : [
          {
            key: 'credits',
            label: totalCredits,
            value: days.reduce((sum, day) => sum + day.credits, 0),
          },
        ]),
    {
      key: 'tokens',
      label: totalTokens,
      value: days.reduce((sum, day) => sum + day.tokens, 0),
    },
    {
      key: 'requests',
      label: totalRequests,
      value: days.reduce((sum, day) => sum + day.requestCount, 0),
    },
  ];

  return (
    <section
      aria-label={title.value}
      className="flex w-full min-w-0 flex-col gap-8"
    >
      <div className="flex flex-col gap-4">
        <SettingsHeader
          title={title}
          actions={
            isOrganizationAdmin && (
              <SwitchSelector
                choices={(['project', 'organization'] as const).map(
                  (choice) => ({ content: scopes[choice], value: choice })
                )}
                value={scope}
                onChange={setScope}
                shape="squircle"
                size="sm"
              />
            )
          }
        />
        <SwitchSelector
          choices={USAGE_RANGES.map((range) => ({
            content: rangeLabels[range],
            value: range,
          }))}
          value={usageRange}
          onChange={setUsageRange}
          shape="squircle"
          size="sm"
          className="self-start"
        />
      </div>

      {isPending && <AIUsageReportSkeleton />}

      {report && !hasUsage && (
        <EmptyState glyph="sparkles" title={noUsage} size="sm" />
      )}

      {report && hasUsage && (
        <>
          <dl className="flex flex-wrap gap-x-12 gap-y-4">
            {figures.map(({ key, label, value }) => (
              <div key={key} className="flex flex-col gap-1">
                <dt className="text-sm text-neutral">{label}</dt>
                <dd className="text-2xl font-medium text-text tabular-nums">
                  <AnimatedNumber value={value} format={FIGURE_FORMAT} />
                </dd>
              </div>
            ))}
          </dl>
          <AIUsageChart days={days} />
          <AIUsageBreakdown report={report} />
        </>
      )}
    </section>
  );
};
