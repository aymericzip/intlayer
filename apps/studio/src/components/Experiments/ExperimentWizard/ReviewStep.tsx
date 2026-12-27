import type { ExperimentPreflight } from '@intlayer/backend-contract/experiment';
import {
  TriangleAlert as AlertTriangle,
  CircleCheck as CheckCircle2,
  CircleX as XCircle,
} from '@intlayer/design-system/icons';
import { Tag } from '@intlayer/design-system/tag';
import type { FC } from 'react';
import { useIntlayer, useLocale } from 'react-intlayer';
import { PageError } from '#components/PageStates/PageStates';
import { ArmLabel } from '../ArmLabel';
import { DetailList, type DetailListItem } from '../DetailList';
import { getArmColors } from '../utils/armColors';
import {
  type ExperimentDraft,
  formatArmValue,
  formatCount,
  getArmShares,
} from '../utils/experimentUtils';

type ReviewStepProps = {
  draft: ExperimentDraft;
  /** `undefined` while the check runs. */
  preflight: ExperimentPreflight | undefined;
  /** The check itself failed: nothing is known about the draft. */
  hasPreflightFailed: boolean;
  onRetryPreflight: () => void;
};

/** Summary of the draft and the result of the backend preflight. */
export const ReviewStep: FC<ReviewStepProps> = ({
  draft,
  preflight,
  hasPreflightFailed,
  onRetryPreflight,
}) => {
  const { locale } = useLocale();
  const { wizard } = useIntlayer('experiments-dashboard');
  const { review } = wizard;
  const shares = getArmShares(draft.arms);
  const colors = getArmColors(draft.arms);

  const describeIssue = (
    kind: 'errors' | 'warnings',
    issue: { code: string; target?: string; locale?: string }
  ) => {
    const messages = review[kind] as Record<string, { value: string }>;
    const message = messages[issue.code]?.value ?? issue.code;

    return [message, issue.target, issue.locale].filter(Boolean).join(' · ');
  };

  const summaryItems: DetailListItem[] = [
    { id: 'name', label: wizard.name, value: draft.name },
    {
      id: 'flag',
      label: wizard.target.flag,
      value: <code dir="ltr">{draft.flagKey}</code>,
    },
    {
      id: 'arms',
      label: wizard.steps.arms,
      value: (
        <ul className="flex flex-col gap-2">
          {draft.arms.map((arm, index) => (
            <li
              key={formatArmValue(arm.value)}
              className="flex items-center justify-between gap-4"
            >
              <ArmLabel arm={arm} color={colors[index]} />
              <span className="tabular-nums">
                {Math.round(shares[index] ?? 0)} %
              </span>
            </li>
          ))}
        </ul>
      ),
    },
    {
      id: 'allocation',
      label: wizard.audience.allocation,
      value: `${draft.allocationPercent} %`,
    },
    {
      id: 'goals',
      label: wizard.steps.goals,
      value: (
        <ul className="flex flex-col gap-2">
          {draft.goals.map((goal) => (
            <li key={goal.key} className="flex items-center gap-2">
              <code dir="ltr">{goal.key}</code>
              {goal.isPrimary && (
                <Tag color="neutral" size="xs">
                  {wizard.goals.primary}
                </Tag>
              )}
            </li>
          ))}
        </ul>
      ),
    },
  ];

  return (
    <div className="flex flex-col gap-8">
      <section className="flex flex-col gap-4">
        <h3 className="text-base font-medium">{review.summary}</h3>
        <DetailList items={summaryItems} />
      </section>

      <section className="flex flex-col gap-3" aria-live="polite">
        <h3 className="text-base font-medium">{review.checks}</h3>
        {hasPreflightFailed ? (
          <PageError size="sm" onRetry={onRetryPreflight} />
        ) : !preflight ? (
          <p className="text-sm text-neutral">{review.running}</p>
        ) : (
          <>
            <ul className="flex flex-col gap-2 text-sm">
              {preflight.errors.map((issue) => (
                <li
                  key={`${issue.code}-${issue.target ?? ''}`}
                  className="flex items-start gap-2 text-error"
                >
                  <XCircle className="mt-0.5 size-4 shrink-0" aria-hidden />
                  {describeIssue('errors', issue)}
                </li>
              ))}
              {preflight.warnings.map((issue) => (
                <li
                  key={`${issue.code}-${issue.target ?? ''}-${issue.locale ?? ''}`}
                  className="flex items-start gap-2 text-warning"
                >
                  <AlertTriangle
                    className="mt-0.5 size-4 shrink-0"
                    aria-hidden
                  />
                  {describeIssue('warnings', issue)}
                </li>
              ))}
              {preflight.errors.length + preflight.warnings.length === 0 && (
                <li className="flex items-center gap-2 text-success">
                  <CheckCircle2 className="size-4" aria-hidden />
                  {review.allGood}
                </li>
              )}
            </ul>
            <p className="text-sm text-neutral">
              {review.requiredSample({
                count: formatCount(preflight.requiredSample, locale),
              })}
              {' · '}
              {preflight.estimatedDays === null
                ? review.unknownDuration
                : review.estimatedDays({ days: preflight.estimatedDays })}
            </p>
          </>
        )}
      </section>
    </div>
  );
};
