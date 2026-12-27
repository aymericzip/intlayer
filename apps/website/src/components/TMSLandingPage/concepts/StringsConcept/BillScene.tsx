import { AnimatedNumber } from '@intlayer/design-system/animated-number';
import { cn } from '@intlayer/design-system/utils';
import { type FC, useRef, useState } from 'react';
import { useIntlayer, useLocale } from 'react-intlayer';
import {
  ProductSection,
  SectionHeading,
} from '~/components/ProductLanding/layout';
import { useMotionValueEvent, useReducedMotion, useScroll } from '~/motion';
import { getStageIndex } from './stageIndex';

const WORD_COUNT = 10_000;
const LANGUAGE_COUNT = 12;
const LANGUAGES = Array.from(
  { length: LANGUAGE_COUNT },
  (_, languageIndex) => languageIndex + 1
);

/** Per-word cost stacking up, language after language, beside a flat rate. */
export const BillScene: FC = () => {
  const chartRef = useRef<HTMLDivElement>(null);
  const [scrolledCount, setScrolledCount] = useState(1);
  const isMotionReduced = useReducedMotion();
  const { locale } = useLocale();
  const { strings } = useIntlayer('tms-concepts');
  const { scrollYProgress } = useScroll({
    target: chartRef,
    offset: ['start 75%', 'end 95%'],
  });

  useMotionValueEvent(scrollYProgress, 'change', (progress) =>
    setScrolledCount(getStageIndex(progress, LANGUAGE_COUNT) + 1)
  );

  const languageCount = isMotionReduced ? LANGUAGE_COUNT : scrolledCount;
  const formatNumber = (value: number) => value.toLocaleString(locale);

  return (
    <ProductSection className="mx-auto max-w-325 md:py-32">
      <SectionHeading
        title={strings.bill.title}
        description={strings.bill.description}
      />
      <p className="sr-only">
        {formatNumber(WORD_COUNT * LANGUAGE_COUNT)} {strings.bill.words} (
        {strings.bill.languages}: {LANGUAGE_COUNT})
      </p>
      <div ref={chartRef} aria-hidden className="flex flex-col gap-10">
        <p className="flex flex-wrap items-baseline gap-x-4 text-foreground">
          <span className="text-6xl leading-none font-medium tabular-nums md:text-9xl">
            <AnimatedNumber value={WORD_COUNT * languageCount} />
          </span>
          <span className="text-lg text-muted-foreground">
            {strings.bill.words} ({strings.bill.languages}: {languageCount})
          </span>
        </p>
        <div className="grid h-72 grid-cols-12 items-end gap-1.5 md:h-80 md:gap-3">
          {LANGUAGES.map((language) => {
            const isBilled = language <= languageCount;
            return (
              <div
                key={language}
                className="relative flex h-full flex-col justify-end"
              >
                <div
                  className={cn(
                    'origin-bottom rounded-t-md bg-text transition-transform duration-500 ease-out md:rounded-t-xl',
                    !isBilled && 'scale-y-0'
                  )}
                  style={{ height: `${(language / LANGUAGE_COUNT) * 100}%` }}
                />
                {/* The flat rate stays level whatever the language count */}
                <div className="absolute inset-x-0 bottom-0 h-[8.33%] rounded-t-md bg-(--primary) md:rounded-t-xl" />
              </div>
            );
          })}
        </div>
        <p className="flex flex-wrap gap-x-8 gap-y-2 text-sm text-muted-foreground">
          <span className="flex items-center gap-2">
            <span className="size-3 rounded-sm bg-text" />
            {strings.bill.perWord}
          </span>
          <span className="flex items-center gap-2">
            <span className="size-3 rounded-sm bg-(--primary)" />
            {strings.bill.flat}
          </span>
        </p>
      </div>
    </ProductSection>
  );
};
