import { useMotionValueEvent, useScroll } from 'framer-motion';
import { type FC, useEffect, useRef, useState } from 'react';
import { useIntlayer } from 'react-intlayer';
import { Reveal } from '~/components/ProductLanding/motion';
import { ScrollProgress } from '~/components/ProductLanding/ScrollProgress';
import { BLOG_POSTS, type SampleLocale } from './blogPosts';
import { RecordGrid } from './RecordGrid';
import { SchemaCode } from './SchemaCode';
import {
  getStepIndex,
  SCHEMA_STEPS,
  type SchemaStepKey,
} from './schemaExample';

const LAST_STEP_INDEX = SCHEMA_STEPS.length - 1;

/** Language the table switches to once Auto Fill is on. */
const FILLED_LOCALE: SampleLocale = 'ja';

/**
 * Schema beside its table. Scrolling, or clicking a field, draws the columns
 * one after the other. Everything is drawn without JavaScript.
 */
export const SchemaWorkbench: FC = () => {
  const { schema } = useIntlayer('database-page');
  const trackRef = useRef<HTMLDivElement>(null);
  const [scrollIndex, setScrollIndex] = useState(LAST_STEP_INDEX);
  const [clickedIndex, setClickedIndex] = useState<number | null>(null);
  const [chosenLocale, setChosenLocale] = useState<SampleLocale | null>(null);
  const { scrollYProgress } = useScroll({
    target: trackRef,
    offset: ['start start', 'end end'],
  });

  const followScroll = (progress: number) => {
    const track = trackRef.current;
    // Too low a window: nothing is pinned, the table stays complete
    const isPinned = track !== null && track.offsetHeight > window.innerHeight;
    const nextIndex = isPinned ? getStepIndex(progress) : LAST_STEP_INDEX;
    if (nextIndex === scrollIndex) return;

    setScrollIndex(nextIndex);
    setClickedIndex(null);
  };

  useMotionValueEvent(scrollYProgress, 'change', followScroll);

  // oxlint-disable-next-line react-hooks/exhaustive-deps -- First position only
  useEffect(() => followScroll(scrollYProgress.get()), []);

  const activeIndex = clickedIndex ?? scrollIndex;
  const { key: activeKey } = SCHEMA_STEPS[activeIndex];
  const isAutoFilled = activeKey === 'autoFill';

  const selectStep = (key: SchemaStepKey) =>
    setClickedIndex(SCHEMA_STEPS.findIndex((step) => step.key === key));

  return (
    <section className="border-b border-neutral pt-20 md:pt-32">
      <Reveal className="px-4 pb-12 sm:px-6 md:px-12 md:pb-16">
        <h2 className="max-w-3xl text-4xl leading-tight font-medium text-balance [word-break:auto-phrase] text-foreground md:text-6xl">
          {schema.title}
        </h2>
        <p className="mt-4 max-w-xl text-lg leading-relaxed text-muted-foreground">
          {schema.description}
        </p>
      </Reveal>

      <div
        ref={trackRef}
        className="[@media(min-height:40rem)]:h-[calc(100svh+6*45svh)]"
      >
        <div className="grid grid-cols-1 border-y border-text/15 bg-background lg:grid-cols-12 [@media(min-height:40rem)]:sticky [@media(min-height:40rem)]:top-16 lg:[@media(min-height:40rem)]:top-[max(4rem,calc(50svh-17rem))]">
          <div className="flex min-w-0 flex-col border-text/15 lg:col-span-5 lg:border-e">
            <div className="flex h-9 shrink-0 items-center border-b border-text/15 px-4 font-mono text-xs text-muted-foreground md:px-6 lg:h-12">
              intlayer.config.ts
            </div>
            <div className="py-2 lg:py-4">
              <SchemaCode activeKey={activeKey} onSelect={selectStep} />
            </div>
            <p
              key={activeKey}
              className="animate-in fade-in mt-auto flex h-16 items-center border-y border-text/15 px-4 text-base leading-snug text-balance text-foreground duration-300 motion-reduce:animate-none md:px-6 lg:h-24 lg:border-b-0 lg:text-xl"
            >
              {schema.steps[activeKey]}
            </p>
          </div>
          <RecordGrid
            posts={BLOG_POSTS}
            locale={chosenLocale ?? (isAutoFilled ? FILLED_LOCALE : 'en')}
            onLocaleChange={setChosenLocale}
            onSelectField={selectStep}
            activeField={isAutoFilled ? undefined : activeKey}
            drawnCount={Math.max(scrollIndex, activeIndex) + 1}
            className="lg:col-span-7 lg:[&_tbody_td]:h-19 max-lg:[&_tbody_tr:nth-child(n+4)]:hidden max-lg:[@media(max-height:43rem)]:[&_tbody_tr:nth-child(n+3)]:hidden"
          />
          <ScrollProgress
            progress={scrollYProgress}
            className="hidden lg:col-span-12 [@media(min-height:40rem)]:block"
          />
        </div>
      </div>
    </section>
  );
};
