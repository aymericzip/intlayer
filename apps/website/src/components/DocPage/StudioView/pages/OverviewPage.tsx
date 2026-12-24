import { Button } from '@intlayer/design-system/button';
import { getLocaleName } from 'intlayer';
import { type FC, useState } from 'react';
import { useIntlayer, useLocale } from 'react-intlayer';
import { GuideBadge } from '../GuideCard';
import {
  DICTIONARIES,
  getCompletion,
  KEY_COUNT,
  MISSING_KEYS,
  SAMPLE_LOCALES,
} from '../samplePages';

/** Translation progress of the project. */
export const OverviewPage: FC = () => {
  const { overview: labels } = useIntlayer('studio-guide');
  const { locale } = useLocale();
  const [missingKeys, setMissingKeys] = useState(MISSING_KEYS);
  const percentFormat = new Intl.NumberFormat(locale, { style: 'percent' });
  const completion = getCompletion(SAMPLE_LOCALES, missingKeys);
  const figures = [
    {
      key: 'completion',
      label: labels.completion,
      value: percentFormat.format(completion),
    },
    { key: 'locales', label: labels.locales, value: SAMPLE_LOCALES.length },
    {
      key: 'dictionaries',
      label: labels.dictionaries,
      value: DICTIONARIES.length,
    },
    { key: 'keys', label: labels.keys, value: KEY_COUNT },
  ];

  return (
    <>
      <div className="grid grid-cols-2 gap-y-4 md:grid-cols-4">
        {figures.map(({ key, label, value }) => (
          <div
            key={key}
            className="flex flex-col gap-1 border-neutral/20 pe-4 even:border-s even:ps-4 md:not-first:border-s md:not-first:ps-4"
          >
            <span className="text-xs text-muted-foreground">{label}</span>
            <span className="text-2xl font-medium tabular-nums">{value}</span>
          </div>
        ))}
      </div>
      <section className="flex flex-col gap-3 border-t border-neutral/20 pt-5">
        <div className="flex items-center justify-between gap-3">
          <span className="text-base font-medium">
            {labels.completionByLocale}
          </span>
          <Button
            label={labels.fillMissing.value}
            color="text"
            size="sm"
            disabled={completion === 1}
            onClick={() => setMissingKeys({ en: 0, fr: 0, de: 0, ja: 0 })}
          >
            {labels.fillMissing}
          </Button>
        </div>
        {SAMPLE_LOCALES.map((sampleLocale, localeIndex) => {
          const localeCompletion = getCompletion([sampleLocale], missingKeys);

          return (
            <div
              key={sampleLocale}
              className="flex h-9 items-center gap-3 border-t border-neutral/20 text-sm"
            >
              <span className="flex w-36 shrink-0 items-center gap-2 font-medium">
                {getLocaleName(sampleLocale, locale)}
                {localeIndex === 0 && (
                  <GuideBadge>{labels.defaultTag}</GuideBadge>
                )}
              </span>
              <span className="h-1.5 flex-1 overflow-hidden rounded-full bg-text/10">
                <span
                  className="block h-full rounded-full bg-text transition-[width] duration-700 motion-reduce:transition-none"
                  style={{ width: `${localeCompletion * 100}%` }}
                />
              </span>
              <span className="w-20 text-end text-xs text-warning max-md:hidden">
                {missingKeys[sampleLocale] > 0 && (
                  <>
                    {missingKeys[sampleLocale]} {labels.missingSuffix}
                  </>
                )}
              </span>
              <span className="w-11 text-end text-xs font-medium tabular-nums">
                {percentFormat.format(localeCompletion)}
              </span>
            </div>
          );
        })}
      </section>
    </>
  );
};
