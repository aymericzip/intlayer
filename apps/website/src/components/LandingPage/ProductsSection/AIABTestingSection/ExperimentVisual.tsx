import { AnimatedNumber } from '@intlayer/design-system/animated-number';
import { SwitchSelector } from '@intlayer/design-system/switch-selector';
import { cn } from '@intlayer/design-system/utils';
import { type FC, useState } from 'react';
import { useIntlayer } from 'react-intlayer';
import { ArmName } from '~/components/ProductStory/studio/ArmName';
import {
  getConversionRate,
  RESULT_LOCALES,
  RESULTS_BY_LOCALE,
  type ResultLocale,
  SAMPLE_ARMS,
} from '~/components/ProductStory/studio/experimentSample';

const RATE_FORMAT = {
  style: 'percent',
  minimumFractionDigits: 1,
  maximumFractionDigits: 1,
} as const;

/** Conversion rate filling a whole bar. */
const HIGHEST_RATE = 0.06;

/** Conversion rate of each version, in the chosen language. */
export const ExperimentVisual: FC = () => {
  const { rateColumn, languageColumn } = useIntlayer('experiment-studio');
  const [resultLocale, setResultLocale] = useState<ResultLocale>('fr');

  return (
    <div className="flex flex-col gap-6 md:gap-8">
      <div className="flex items-center justify-between gap-4">
        <span className="text-sm text-muted-foreground">{rateColumn}</span>
        <SwitchSelector
          size="xs"
          aria-label={languageColumn.value}
          value={resultLocale}
          onChange={setResultLocale}
          choices={RESULT_LOCALES.map((value) => ({ content: value, value }))}
        />
      </div>
      {SAMPLE_ARMS.map((arm) => {
        const rate = getConversionRate(RESULTS_BY_LOCALE[resultLocale][arm]);

        return (
          <div key={arm} className="flex flex-col gap-3">
            <div className="flex items-end justify-between gap-4">
              <ArmName arm={arm} />
              <span className="text-2xl leading-none font-medium tabular-nums md:text-3xl">
                <AnimatedNumber value={rate} format={RATE_FORMAT} />
              </span>
            </div>
            <span className="h-2 w-full overflow-hidden rounded-full bg-text/8">
              <span
                className={cn(
                  'block h-full rounded-full transition-[width] duration-500 ease-out motion-reduce:transition-none',
                  arm === 'default' ? 'bg-text' : 'bg-blue-600 dark:bg-blue-400'
                )}
                style={{ width: `${(rate / HIGHEST_RATE) * 100}%` }}
              />
            </span>
          </div>
        );
      })}
    </div>
  );
};
