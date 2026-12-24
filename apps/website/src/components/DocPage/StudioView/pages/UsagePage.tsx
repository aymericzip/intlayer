import type { FC } from 'react';
import { useIntlayer, useLocale } from 'react-intlayer';
import { GuideCard } from '../GuideCard';

/** Tokens used by the sample project over the last days. */
const DAILY_TOKENS = [
  2_400, 5_100, 3_800, 900, 0, 6_200, 7_400, 4_300, 5_900, 2_800, 1_200, 0,
  8_100, 6_600,
] as const;

const MAXIMUM_TOKENS = Math.max(...DAILY_TOKENS);

/** AI usage of the sample project, day by day. */
export const UsagePage: FC = () => {
  const { usage: labels } = useIntlayer('studio-guide');
  const { locale } = useLocale();
  const numberFormat = new Intl.NumberFormat(locale);

  return (
    <GuideCard title={labels.title}>
      <span className="text-sm font-medium">{labels.chartTitle}</span>
      <ul className="flex h-32 items-end gap-1 border-b border-neutral/20">
        {DAILY_TOKENS.map((tokens, dayIndex) => (
          <li
            // oxlint-disable-next-line react/no-array-index-key -- static sample
            key={dayIndex}
            title={numberFormat.format(tokens)}
            className="flex-1 rounded-t-sm bg-text/60 hover:bg-text"
            style={{ height: `${(tokens / MAXIMUM_TOKENS) * 100}%` }}
          />
        ))}
      </ul>
    </GuideCard>
  );
};
