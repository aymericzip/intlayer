import { AnimatedNumber } from '@intlayer/design-system/animated-number';
import { cn } from '@intlayer/design-system/utils';
import { type FC, useState } from 'react';
import { useLocale } from 'react-intlayer';
import { getChartPaths } from '~/components/AnalyticsLandingPage/chartPath';

/** Illustrative visits of a week, by language. */
const VISITS_BY_LOCALE = {
  en: [820, 910, 870, 1040, 1120, 980, 1210],
  fr: [410, 460, 520, 490, 610, 680, 720],
  ja: [240, 260, 310, 390, 360, 420, 470],
} as const;

type AudienceLocale = keyof typeof VISITS_BY_LOCALE;

const AUDIENCE_LOCALES = Object.keys(VISITS_BY_LOCALE) as AudienceLocale[];

const CHART_SIZE = { width: 400, height: 120 } as const;

/** Visits by language: choosing one draws its week. */
export const AudienceVisual: FC = () => {
  const { locale } = useLocale();
  const [selectedLocale, setSelectedLocale] = useState<AudienceLocale>('en');
  const languageNames = new Intl.DisplayNames([locale], { type: 'language' });

  const visits = VISITS_BY_LOCALE[selectedLocale];
  const highestVisits = Math.max(...visits) * 1.1;
  const { line, area } = getChartPaths(
    visits.map((count) => count / highestVisits),
    CHART_SIZE
  );

  return (
    <div className="flex min-h-0 flex-col gap-3 md:gap-6">
      <svg
        aria-hidden
        viewBox={`0 0 ${CHART_SIZE.width} ${CHART_SIZE.height}`}
        preserveAspectRatio="none"
        className="h-20 w-full border-b border-text/10 md:h-36"
      >
        <path d={area} className="fill-blue-600/10 dark:fill-blue-400/15" />
        <path
          d={line}
          fill="none"
          strokeWidth={2}
          vectorEffect="non-scaling-stroke"
          className="stroke-blue-600 dark:stroke-blue-400"
        />
      </svg>
      <ul className="-mx-2 flex flex-col">
        {AUDIENCE_LOCALES.map((audienceLocale) => {
          const isSelected = audienceLocale === selectedLocale;
          const total = VISITS_BY_LOCALE[audienceLocale].reduce(
            (sum, count) => sum + count,
            0
          );

          return (
            <li key={audienceLocale}>
              <button
                type="button"
                aria-pressed={isSelected}
                onClick={() => setSelectedLocale(audienceLocale)}
                className={cn(
                  'flex w-full cursor-pointer items-center justify-between gap-4 rounded-lg px-2 py-2 text-sm transition-colors hover:bg-text/5 focus-visible:outline-2 focus-visible:outline-text',
                  isSelected
                    ? 'bg-text/5 text-foreground'
                    : 'text-muted-foreground'
                )}
              >
                <span className="truncate first-letter:uppercase">
                  {languageNames.of(audienceLocale)}
                </span>
                <span className="tabular-nums">
                  <AnimatedNumber value={total} />
                </span>
              </button>
            </li>
          );
        })}
      </ul>
    </div>
  );
};
