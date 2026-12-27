import { AnimatedNumber } from '@intlayer/design-system/animated-number';
import { SettingsHeader } from '@intlayer/design-system/studio';
import { SwitchSelector } from '@intlayer/design-system/switch-selector';
import { type FC, useState } from 'react';
import { useIntlayer, useLocale } from 'react-intlayer';
import { getSampleUsage, USAGE_RANGES, type UsageRange } from '../sampleUsage';

/** AI usage of the sample project, day by day. */
export const UsagePage: FC = () => {
  const { usage: labels } = useIntlayer('studio-guide');
  const { locale } = useLocale();
  const [range, setRange] = useState<UsageRange>('last30Days');
  const numberFormat = new Intl.NumberFormat(locale);
  const { dailyTokens, tokens, credits, requests } = getSampleUsage(range);
  const maximumTokens = Math.max(...dailyTokens);
  const figures = [
    { key: 'credits', label: labels.credits, value: credits },
    { key: 'tokens', label: labels.tokens, value: tokens },
    { key: 'requests', label: labels.requests, value: requests },
  ];

  return (
    <div className="flex w-full min-w-0 flex-col gap-8">
      <div className="flex flex-col gap-4">
        <SettingsHeader title={labels.title} />
        <SwitchSelector
          choices={USAGE_RANGES.map((value) => ({
            content: labels.ranges[value].value,
            value,
          }))}
          value={range}
          onChange={(value: UsageRange) => setRange(value)}
          shape="squircle"
          size="sm"
          aria-label={labels.title.value}
          className="self-start"
        />
      </div>
      <dl className="flex flex-wrap gap-x-12 gap-y-4">
        {figures.map(({ key, label, value }) => (
          <div key={key} className="flex flex-col gap-1">
            <dt className="text-sm text-neutral">{label}</dt>
            <dd className="text-2xl font-medium text-text tabular-nums">
              <AnimatedNumber value={value} />
            </dd>
          </div>
        ))}
      </dl>
      <div className="flex flex-col gap-3">
        <h4 className="text-sm font-medium text-text">{labels.chartTitle}</h4>
        <ul className="flex h-40 items-end gap-0.5 border-b border-neutral/20">
          {dailyTokens.map((dayTokens, dayIndex) => (
            <li
              // oxlint-disable-next-line react/no-array-index-key -- one bar per day, in a fixed order
              key={dayIndex}
              title={numberFormat.format(dayTokens)}
              className="flex-1 rounded-t-sm bg-text/60 transition-colors hover:bg-text"
              style={{ height: `${(dayTokens / maximumTokens) * 100}%` }}
            />
          ))}
        </ul>
      </div>
    </div>
  );
};
