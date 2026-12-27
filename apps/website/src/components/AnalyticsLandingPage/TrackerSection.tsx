import { AnimatedNumber } from '@intlayer/design-system/animated-number';
import { Button } from '@intlayer/design-system/button';
import { type FC, useState } from 'react';
import { useIntlayer } from 'react-intlayer';
import { useNumber } from 'react-intlayer/format';
import {
  FrameworkProvider,
  useFramework,
} from '~/components/LandingPage/FeaturesSection/FrameworkContext';
import { FrameworkSelector } from '~/components/LandingPage/FeaturesSection/FrameworkSelector';
import { CodePanel } from '~/components/ProductLanding/CodePanel';
import { ChapterText } from './chapters/ChapterText';
import { TRACKER_EXAMPLES } from './trackerExamples';

/** Clicks of the 13 previous days, then of today before the visitor came. */
const CLICKS_PER_DAY = [9, 12, 11, 5, 4, 13, 15, 14, 16, 12, 6, 5, 17] as const;
const CLICKS_TODAY = 8;

const TrackerCode: FC = () => {
  const { framework } = useFramework();
  const { fileName, lang, code } = TRACKER_EXAMPLES[framework];

  return (
    <div className="flex min-w-0 flex-col gap-4">
      <div className="max-w-full overflow-x-auto">
        <FrameworkSelector />
      </div>
      <div dir="ltr">
        <CodePanel
          key={framework}
          label={fileName}
          lang={lang}
          code={code}
          className="min-h-96 rounded-3xl"
        />
      </div>
    </div>
  );
};

/** Code of a goal, beside the button that sends it and its counter. */
export const TrackerSection: FC = () => {
  const { title, description, tryIt, counted, chartLabel } =
    useIntlayer('analytics-tracker');
  const formatNumber = useNumber();
  const [clickCount, setClickCount] = useState(0);
  const days = [...CLICKS_PER_DAY, CLICKS_TODAY + clickCount];
  const busiestDay = Math.max(...days);
  const today = days.length - 1;

  return (
    <section className="border-t border-neutral px-4 py-24 sm:px-6 md:px-12 md:py-36">
      <div className="mx-auto flex max-w-430 flex-col gap-14">
        <ChapterText title={title} description={description} />
        <div className="grid items-stretch gap-10 lg:grid-cols-2 lg:gap-20">
          <FrameworkProvider>
            <TrackerCode />
          </FrameworkProvider>
          <div className="flex flex-col justify-between gap-10">
            <div className="flex flex-wrap items-center gap-4">
              <Button
                type="button"
                color="text"
                size="lg"
                roundedSize="full"
                label="Get started"
                onClick={() => setClickCount((count) => count + 1)}
              >
                Get started
              </Button>
              <span className="text-sm text-muted-foreground">{tryIt}</span>
            </div>
            <p className="flex flex-col gap-3" aria-live="polite">
              <span className="text-7xl leading-none font-medium tracking-tight text-foreground md:text-9xl">
                <AnimatedNumber value={days[today]} />
              </span>
              <span className="text-lg text-muted-foreground">
                <span className="font-mono text-foreground" dir="ltr">
                  cta_click
                </span>{' '}
                {counted}
              </span>
            </p>
            <div
              dir="ltr"
              // oxlint-disable-next-line jsx-a11y/prefer-tag-over-role -- chart drawn with elements
              role="img"
              aria-label={chartLabel.value}
              className="flex h-32 items-end gap-1 border-b border-text/20"
            >
              {days.map((clicks, index) => (
                <span
                  // oxlint-disable-next-line react/no-array-index-key -- days are positional
                  key={index}
                  title={formatNumber(clicks)}
                  className={`flex-1 rounded-t-sm transition-[height] duration-300 ease-out motion-reduce:transition-none ${index === today ? 'bg-text' : 'bg-text/25'}`}
                  style={{ height: `${(clicks / busiestDay) * 100}%` }}
                />
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
