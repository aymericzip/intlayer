import { AnimatedNumber } from '@intlayer/design-system/animated-number';
import { Button } from '@intlayer/design-system/button';
import { WandSparkles } from '@intlayer/design-system/icons';
import {
  InsightsSection,
  LocaleCompletionRow,
  Stat,
  StatStrip,
} from '@intlayer/design-system/studio';
import { cn } from '@intlayer/design-system/utils';
import { getLocaleName } from 'intlayer';
import { type FC, type ReactNode, useState } from 'react';
import { useIntlayer, useLocale } from 'react-intlayer';
import {
  DICTIONARIES,
  getCompletion,
  KEY_COUNT,
  MISSING_KEYS,
  SAMPLE_LOCALES,
} from '../samplePages';

const PERCENT_FORMAT = { style: 'percent' } as const;

type FigureProps = {
  label: ReactNode;
  value: ReactNode;
  isWarning?: boolean;
};

const Figure: FC<FigureProps> = ({ label, value, isWarning = false }) => (
  <span>
    {label}{' '}
    <span
      className={cn(
        'font-medium tabular-nums',
        isWarning ? 'text-warning' : 'text-text'
      )}
    >
      {value}
    </span>
  </span>
);

/** Translation progress of the project. */
export const OverviewPage: FC = () => {
  const { overview: labels } = useIntlayer('studio-guide');
  const { locale } = useLocale();
  const [missingKeys, setMissingKeys] = useState(MISSING_KEYS);
  const completion = getCompletion(SAMPLE_LOCALES, missingKeys);
  const totalCount = KEY_COUNT * SAMPLE_LOCALES.length;
  const missingCount = SAMPLE_LOCALES.reduce(
    (total, sampleLocale) => total + missingKeys[sampleLocale],
    0
  );
  const translatedLocaleCount = SAMPLE_LOCALES.filter(
    (sampleLocale) => missingKeys[sampleLocale] === 0
  ).length;
  const hasMissing = missingCount > 0;

  return (
    <div className="flex w-full min-w-0 flex-col gap-12">
      <StatStrip>
        <Stat
          label={labels.completion}
          value={<AnimatedNumber value={completion} format={PERCENT_FORMAT} />}
          hint={
            <>
              <AnimatedNumber value={totalCount - missingCount} /> /{' '}
              <AnimatedNumber value={totalCount} /> {labels.translatedSuffix}
            </>
          }
        />
        <Stat
          label={labels.locales}
          value={<AnimatedNumber value={SAMPLE_LOCALES.length} />}
          hint={getLocaleName(SAMPLE_LOCALES[0], locale)}
        />
        <Stat
          label={labels.dictionaries}
          value={<AnimatedNumber value={DICTIONARIES.length} />}
        />
        <Stat
          label={labels.keys}
          value={<AnimatedNumber value={KEY_COUNT} />}
        />
      </StatStrip>
      <InsightsSection
        title={labels.completionByLocale}
        description={
          <span className="flex flex-wrap gap-x-6 gap-y-1">
            <Figure
              label={labels.missingTranslations}
              value={<AnimatedNumber value={missingCount} />}
              isWarning={hasMissing}
            />
            <Figure
              label={labels.fullyTranslatedLocales}
              value={
                <>
                  <AnimatedNumber value={translatedLocaleCount} /> /{' '}
                  <AnimatedNumber value={SAMPLE_LOCALES.length} />
                </>
              }
            />
          </span>
        }
        actions={
          hasMissing && (
            <Button
              label={labels.fillMissing.value}
              Icon={WandSparkles}
              color="text"
              onClick={() => setMissingKeys({ en: 0, fr: 0, de: 0, ja: 0 })}
            >
              {labels.fillMissing}
            </Button>
          )
        }
      >
        <ul className="flex flex-col">
          {SAMPLE_LOCALES.map((sampleLocale, localeIndex) => (
            <LocaleCompletionRow
              key={sampleLocale}
              locale={sampleLocale}
              localeName={getLocaleName(sampleLocale, locale)}
              tag={localeIndex === 0 && labels.defaultTag}
              completionRate={getCompletion([sampleLocale], missingKeys)}
              missing={
                missingKeys[sampleLocale] > 0 && (
                  <>
                    <AnimatedNumber value={missingKeys[sampleLocale]} />{' '}
                    {labels.missingSuffix}
                  </>
                )
              }
              hasMissingColumn={hasMissing}
            />
          ))}
        </ul>
      </InsightsSection>
    </div>
  );
};
