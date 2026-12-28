import type {
  AIUsageCounts,
  AIUsageReport,
} from '@intlayer/backend-contract/ai';
import { ScrollFade } from '@intlayer/design-system/scroll-fade';
import { SwitchSelector } from '@intlayer/design-system/switch-selector';
import { type FC, type ReactNode, useState } from 'react';
import { useIntlayer } from 'react-intlayer';
import { useNumber } from 'react-intlayer/format';

/** What the usage is grouped by. */
type AIUsageDimension =
  | 'feature'
  | 'model'
  | 'accessKey'
  | 'member'
  | 'project';

type AIUsageBreakdownRow = AIUsageCounts & { key: string; label: ReactNode };

type AIUsageBreakdownProps = { report: AIUsageReport };

/**
 * Share of each feature, model, access key, member or project in the usage.
 * The backend only sends the members to the admins: no data, no choice.
 */
export const AIUsageBreakdown: FC<AIUsageBreakdownProps> = ({ report }) => {
  const {
    breakdownLabel,
    breakdowns,
    withoutAccessKey,
    deletedAccessKey,
    unknown,
    ownAccessKeysNote,
    noUsage,
  } = useIntlayer('ai-usage-report');
  const { features } = useIntlayer('organization-ai-credits');
  const {
    tokens,
    requests,
    ownKey,
    unknown: unknownModel,
  } = useIntlayer('ai-model-usage');
  const formatNumber = useNumber();
  const [selectedDimension, setSelectedDimension] =
    useState<AIUsageDimension>('feature');

  const rowsByDimension: Partial<
    Record<AIUsageDimension, AIUsageBreakdownRow[]>
  > = {
    feature: report.byFeature.map((usage) => ({
      ...usage,
      key: usage.feature,
      label: features[usage.feature],
    })),
    model: report.byModel.map((usage) => ({
      ...usage,
      key: `${usage.provider}-${usage.model}-${usage.isOwnKey}`,
      label: (
        <>
          <bdi dir="ltr" className="font-mono">
            {usage.provider ?? unknownModel} / {usage.model ?? unknownModel}
          </bdi>
          {usage.isOwnKey && <span className="text-neutral"> · {ownKey}</span>}
        </>
      ),
    })),
    accessKey: report.byAccessKey.map((usage) => ({
      ...usage,
      key: usage.accessKeyId ?? 'none',
      label:
        usage.accessKeyId === null
          ? withoutAccessKey
          : (usage.name ?? deletedAccessKey),
    })),
    member: report.byMember?.map((usage) => ({
      ...usage,
      key: usage.userId ?? 'unknown',
      label: usage.name ?? unknown,
    })),
    project: report.byProject?.map((usage) => ({
      ...usage,
      key: usage.projectId ?? 'unknown',
      label: usage.name ?? unknown,
    })),
  };

  const dimensions = (
    ['feature', 'model', 'accessKey', 'member', 'project'] as const
  ).filter((dimension) => rowsByDimension[dimension]);
  // The projects leave the report with the organization scope
  const dimension = dimensions.includes(selectedDimension)
    ? selectedDimension
    : 'feature';
  const rows = rowsByDimension[dimension] ?? [];
  const totalTokens = Math.max(
    1,
    report.days.reduce((sum, day) => sum + day.tokens, 0)
  );

  return (
    <div className="flex flex-col gap-4">
      <ScrollFade
        orientation="horizontal"
        role="group"
        aria-label={breakdownLabel.value}
        className="max-w-full self-start"
      >
        <SwitchSelector
          choices={dimensions.map((choice) => ({
            content: breakdowns[choice],
            value: choice,
          }))}
          value={dimension}
          onChange={setSelectedDimension}
          shape="squircle"
          size="sm"
        />
      </ScrollFade>

      {dimension === 'accessKey' && report.byMember === null && (
        <p className="text-sm text-neutral">{ownAccessKeysNote}</p>
      )}

      {rows.length === 0 ? (
        <p className="text-sm text-neutral">{noUsage}</p>
      ) : (
        <ul className="flex flex-col gap-3">
          {rows.map((row) => (
            <li key={row.key} className="flex flex-col gap-1.5">
              <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 text-sm">
                <span className="min-w-0 wrap-anywhere text-text">
                  {row.label}
                </span>
                <span className="text-neutral tabular-nums">
                  {requests({ count: formatNumber(row.requestCount) })}
                  {' · '}
                  <span className="font-medium text-text">
                    {tokens({ count: formatNumber(row.tokens) })}
                  </span>
                </span>
              </div>
              <div
                aria-hidden
                className="h-1.5 w-full overflow-hidden rounded-full bg-neutral/10"
              >
                <div
                  className="h-full min-w-1 rounded-full bg-text/60"
                  style={{ width: `${(row.tokens / totalTokens) * 100}%` }}
                />
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
};
