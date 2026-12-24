import type { AIUsageReport } from '@intlayer/backend-contract/ai';
import type { FC } from 'react';
import { useIntlayer } from 'react-intlayer';
import { useDate, useNumber } from 'react-intlayer/format';

/** `YYYY-MM-DD` (UTC day) → a Date at noon UTC, safe to format in any timezone. */
const parseUTCDay = (day: string): Date => new Date(`${day}T12:00:00Z`);

type AIUsageChartProps = { days: AIUsageReport['days'] };

/** One bar per day, scaled on the busiest day of the period. */
export const AIUsageChart: FC<AIUsageChartProps> = ({ days }) => {
  const { chartTitle } = useIntlayer('ai-usage-report');
  const { tokens, requests } = useIntlayer('ai-model-usage');
  const formatNumber = useNumber();
  const formatDate = useDate();

  const maximumTokens = Math.max(1, ...days.map((day) => day.tokens));
  const formatDay = (day: string) =>
    formatDate(parseUTCDay(day), { dateStyle: 'medium', timeZone: 'UTC' });

  return (
    <div className="flex flex-col gap-3">
      <h4 className="text-sm font-medium text-text">{chartTitle}</h4>
      <ul className="flex h-40 items-end gap-0.5 border-b border-neutral/20">
        {days.map((day) => {
          const summary = [
            formatDay(day.date),
            tokens({ count: formatNumber(day.tokens) }).value,
            requests({ count: formatNumber(day.requestCount) }).value,
          ].join(' · ');

          return (
            <li
              key={day.date}
              title={summary}
              aria-label={summary}
              className="group flex h-full flex-1 items-end"
            >
              <div
                className="w-full rounded-t-sm bg-text/60 transition-colors group-hover:bg-text"
                style={{
                  height: `${(day.tokens / maximumTokens) * 100}%`,
                  minHeight: day.tokens > 0 ? 2 : 0,
                }}
              />
            </li>
          );
        })}
      </ul>
      <div className="flex justify-between text-xs text-neutral tabular-nums">
        <span>{formatDay(days[0].date)}</span>
        <span>{formatDay(days[days.length - 1].date)}</span>
      </div>
    </div>
  );
};
