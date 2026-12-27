import type { AICreditBalance } from '@intlayer/backend-contract/ai';
import { AnimatedNumber } from '@intlayer/design-system/animated-number';
import { TriangleAlert } from '@intlayer/design-system/icons';
import type { FC, ReactNode } from 'react';
import { useIntlayer } from 'react-intlayer';
import { useDate } from 'react-intlayer/format';
import { UsageMeter } from '#components/UsageMeter/UsageMeter';

/** Share of the monthly allowance above which the gauge turns to warning. */
export const WARNING_USAGE_RATIO = 0.8;

/**
 * Ratio of the monthly allowance already used, clamped to `[0, 1]`.
 */
export const getUsageRatio = ({
  usedCredits,
  monthlyCredits,
}: Pick<AICreditBalance, 'usedCredits' | 'monthlyCredits'>): number =>
  monthlyCredits > 0 ? Math.min(1, usedCredits / monthlyCredits) : 1;

type AICreditGaugeProps = {
  balance: AICreditBalance;
  /**
   * Names the gauge where no heading does: the line then reads
   * `title … used / total` instead of the full sentences.
   */
  title?: ReactNode;
};

/**
 * Monthly credit gauge: used / total, reset date and an exhaustion warning.
 */
export const AICreditGauge: FC<AICreditGaugeProps> = ({ balance, title }) => {
  const {
    title: defaultTitle,
    usedOf,
    remaining,
    resetsOn,
    exhausted,
  } = useIntlayer('organization-ai-credits');
  const formatDate = useDate();

  const usageRatio = getUsageRatio(balance);
  const isExhausted = balance.remainingCredits <= 0;
  const used = <AnimatedNumber value={balance.usedCredits} />;
  const total = <AnimatedNumber value={balance.monthlyCredits} />;

  return (
    <div className="flex flex-col gap-3">
      <UsageMeter
        accessibleLabel={defaultTitle.value}
        label={title ?? usedOf({ used, total })}
        value={
          title ? (
            <bdi dir="ltr">
              {used} / {total}
            </bdi>
          ) : (
            remaining({
              remaining: <AnimatedNumber value={balance.remainingCredits} />,
            })
          )
        }
        ratio={usageRatio}
        level={
          isExhausted
            ? 'full'
            : usageRatio >= WARNING_USAGE_RATIO
              ? 'warning'
              : 'normal'
        }
        footnote={resetsOn({
          // First instant of the next month in UTC: a timezone behind UTC
          // would show the day before
          date: formatDate(balance.periodEnd, {
            dateStyle: 'long',
            timeZone: 'UTC',
          }),
        })}
      />
      {isExhausted && (
        <p className="flex items-start gap-2 text-sm text-error">
          <TriangleAlert className="mt-0.5 size-4 shrink-0" />
          {exhausted}
        </p>
      )}
    </div>
  );
};
