import { AnimatedNumber } from '@intlayer/design-system/animated-number';
import { Button } from '@intlayer/design-system/button';
import { Check, Plus } from '@intlayer/design-system/icons';
import { cn } from '@intlayer/design-system/utils';
import { getLocaleName } from 'intlayer';
import { type FC, useRef, useState } from 'react';
import { useIntlayer, useLocale } from 'react-intlayer';
import { useNumber } from 'react-intlayer/format';
import { m, type MotionValue, useTransform } from '~/motion';
import {
  getCountryLanguageRanking,
  getLanguageCoverage,
  SITE_LOCALES,
} from '../sampleAudience';
import { useDrawProgress } from '../useDrawProgress';
import { ChapterFigure, ChapterText } from './ChapterText';

const LANGUAGE_RANKING = getCountryLanguageRanking().slice(0, 8);
const HIGHEST_VALUE = LANGUAGE_RANKING[0].value;

/** Part of the scroll between the start of two bars. */
const BAR_DELAY = 0.07;

type LanguageBarProps = {
  progress: MotionValue<number>;
  index: number;
  ratio: number;
  isOffered: boolean;
};

const LanguageBar: FC<LanguageBarProps> = ({
  progress,
  index,
  ratio,
  isOffered,
}) => {
  const start = index * BAR_DELAY;
  const scaleX = useTransform(progress, [start, start + 0.45], [0, 1]);

  return (
    <span className="h-3 w-full">
      <m.span
        className={cn(
          'block h-full origin-left rounded-e-sm transition-colors duration-500 rtl:origin-right',
          isOffered ? 'bg-text' : 'bg-text/20'
        )}
        style={{ width: `${ratio * 100}%`, scaleX }}
      />
    </span>
  );
};

const SHARE_FORMAT = { style: 'percent', maximumFractionDigits: 0 } as const;

/** Visitors whose language is missing: adding one raises the coverage. */
export const LanguageChapter: FC = () => {
  const { title, description, figureLabel, chartLabel, offered, add, remove } =
    useIntlayer('analytics-chapters').language;
  const { locale } = useLocale();
  const formatNumber = useNumber();
  const chartRef = useRef<HTMLUListElement>(null);
  const progress = useDrawProgress(chartRef);
  const [addedLanguages, setAddedLanguages] = useState<string[]>([]);
  const languages: string[] = [...SITE_LOCALES, ...addedLanguages];

  const toggleLanguage = (language: string) =>
    setAddedLanguages((current) =>
      current.includes(language)
        ? current.filter((added) => added !== language)
        : [...current, language]
    );

  return (
    <section className="border-t border-neutral px-4 py-24 sm:px-6 md:px-12 md:py-36">
      <div className="mx-auto grid max-w-430 gap-14 lg:grid-cols-12 lg:gap-20">
        <div className="flex flex-col justify-between gap-14 lg:col-span-5">
          <ChapterText title={title} description={description} />
          <ChapterFigure label={figureLabel}>
            <AnimatedNumber
              value={getLanguageCoverage(languages)}
              format={SHARE_FORMAT}
            />
          </ChapterFigure>
        </div>

        <ul
          ref={chartRef}
          aria-label={chartLabel.value}
          className="flex flex-col lg:col-span-7"
        >
          {LANGUAGE_RANKING.map(({ key, value }, index) => {
            const isIncluded = SITE_LOCALES.some((site) => site === key);
            const isAdded = addedLanguages.includes(key);
            const languageName = getLocaleName(
              key as Parameters<typeof getLocaleName>[0],
              locale
            );

            return (
              <li
                key={key}
                className="flex items-center gap-4 border-b border-text/10 py-4 last:border-b-0"
              >
                <div className="flex min-w-0 flex-1 flex-col gap-2.5">
                  <span className="flex items-baseline justify-between gap-4">
                    <span className="truncate text-lg font-medium text-foreground md:text-xl">
                      {languageName}
                    </span>
                    <span className="text-muted-foreground tabular-nums">
                      {formatNumber(value)}
                    </span>
                  </span>
                  <LanguageBar
                    progress={progress}
                    index={index}
                    ratio={value / HIGHEST_VALUE}
                    isOffered={isIncluded || isAdded}
                  />
                </div>
                <div className="flex w-28 shrink-0 justify-end">
                  {isIncluded ? (
                    <span className="text-sm text-muted-foreground">
                      {offered}
                    </span>
                  ) : (
                    <Button
                      type="button"
                      variant={isAdded ? 'default' : 'outline'}
                      color="text"
                      size="sm"
                      roundedSize="full"
                      Icon={isAdded ? Check : Plus}
                      aria-pressed={isAdded}
                      label={`${isAdded ? remove.value : add.value}: ${languageName}`}
                      onClick={() => toggleLanguage(key)}
                    >
                      {isAdded ? offered : add}
                    </Button>
                  )}
                </div>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
};
