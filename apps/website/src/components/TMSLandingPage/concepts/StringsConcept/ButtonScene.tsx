import { cn } from '@intlayer/design-system/utils';
import { type FC, useRef, useState } from 'react';
import { useIntlayer } from 'react-intlayer';
import { LocaleKey, SectionHeading } from '~/components/ProductLanding/layout';
import { EASE_OUT } from '~/components/ProductLanding/motion';
import { m, useMotionValueEvent, useReducedMotion, useScroll } from '~/motion';
import { LOCALE_SAMPLES, type LocaleSample } from '../localeSamples';
import { getStageIndex } from './stageIndex';

const PILL_CLASS_NAME =
  'inline-flex items-center rounded-full bg-text font-medium whitespace-nowrap text-text-opposite';

const PILL_TEXT_CLASS_NAME =
  'px-[0.7em] py-[0.35em] text-[clamp(1.25rem,6.6vw,6.2rem)] leading-[1.15]';

/** Every label at once: the scene for reduced motion and screen readers. */
const LabelList: FC<{ className?: string }> = ({ className }) => (
  <ul className={cn('flex flex-col items-start gap-4', className)}>
    {LOCALE_SAMPLES.map(({ locale, callToAction, isRightToLeft }) => (
      <li key={locale} className="flex items-center gap-4">
        <LocaleKey locale={locale} />
        <span
          lang={locale}
          dir={isRightToLeft ? 'rtl' : 'ltr'}
          className={cn(PILL_CLASS_NAME, 'px-6 py-3 text-2xl')}
        >
          {callToAction}
        </span>
      </li>
    ))}
  </ul>
);

type StretchingButtonProps = { sample: LocaleSample };

/** Button that takes the width of the current label. */
const StretchingButton: FC<StretchingButtonProps> = ({ sample }) => (
  <span className={cn(PILL_CLASS_NAME, 'relative overflow-hidden')}>
    {/* Stacked labels: only the current one has a width */}
    {LOCALE_SAMPLES.map(({ locale, callToAction, isRightToLeft }) => (
      <span
        key={locale}
        className={cn(
          'grid transition-[grid-template-columns] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]',
          locale === sample.locale ? 'grid-cols-[1fr]' : 'grid-cols-[0fr]'
        )}
      >
        <span className="min-w-0 overflow-hidden">
          <span
            lang={locale}
            dir={isRightToLeft ? 'rtl' : 'ltr'}
            className={cn(
              PILL_TEXT_CLASS_NAME,
              'block transition-opacity duration-300',
              locale !== sample.locale && 'opacity-0'
            )}
          >
            {callToAction}
          </span>
        </span>
      </span>
    ))}
  </span>
);

const COUNT_TRANSITION = { duration: 0.25, ease: EASE_OUT } as const;

type CharacterCountProps = { text: string };

/** Length of a text, the new count rising in the place of the last one. */
const CharacterCount: FC<CharacterCountProps> = ({ text }) => {
  const { strings } = useIntlayer('tms-concepts');
  const [shownText, setShownText] = useState(text);
  const [leavingText, setLeavingText] = useState<string | null>(null);

  if (text !== shownText) {
    setLeavingText(shownText);
    setShownText(text);
  }

  const getLabel = (countedText: string) => (
    <>
      {Array.from(countedText).length} {strings.button.characters}
    </>
  );

  return (
    <span className="grid justify-items-center *:col-start-1 *:row-start-1">
      {leavingText !== null && (
        <m.span
          key={`leaving-${leavingText}`}
          initial={{ opacity: 1, y: 0 }}
          animate={{ opacity: 0, y: -6 }}
          transition={COUNT_TRANSITION}
        >
          {getLabel(leavingText)}
        </m.span>
      )}
      <m.span
        key={shownText}
        // The first count is there from the start
        initial={leavingText === null ? false : { opacity: 0, y: 6 }}
        animate={{ opacity: 1, y: 0 }}
        transition={COUNT_TRANSITION}
      >
        {getLabel(shownText)}
      </m.span>
    </span>
  );
};

/** Pinned for two screens: one button goes through six languages. */
export const ButtonScene: FC = () => {
  const sceneRef = useRef<HTMLElement>(null);
  const [stageIndex, setStageIndex] = useState(0);
  const isMotionReduced = useReducedMotion();
  const { strings } = useIntlayer('tms-concepts');
  const { scrollYProgress } = useScroll({
    target: sceneRef,
    offset: ['start start', 'end end'],
  });

  useMotionValueEvent(scrollYProgress, 'change', (progress) =>
    setStageIndex(getStageIndex(progress, LOCALE_SAMPLES.length))
  );

  const sample = LOCALE_SAMPLES[stageIndex];
  const heading = (
    <SectionHeading
      className="mb-0"
      title={strings.button.title}
      description={strings.button.description}
    />
  );

  if (isMotionReduced) {
    return (
      <section
        ref={sceneRef}
        className="border-y border-neutral bg-card px-4 py-20 sm:px-6 md:px-12"
      >
        <div className="mx-auto flex max-w-325 flex-col gap-12">
          {heading}
          <LabelList />
        </div>
      </section>
    );
  }

  return (
    <section
      ref={sceneRef}
      className="relative h-[300svh] border-y border-neutral bg-card"
    >
      <div className="sticky top-14 flex h-[calc(100svh-3.5rem)] flex-col py-12 md:py-16">
        <div className="mx-auto w-full max-w-325 px-4 sm:px-6 md:px-12">
          {heading}
        </div>

        <LabelList className="sr-only" />

        <div
          aria-hidden
          className="flex flex-1 flex-col items-center justify-center gap-8"
        >
          <StretchingButton sample={sample} />
          <span className="flex h-6 items-center gap-2 text-sm text-muted-foreground tabular-nums">
            <CharacterCount text={sample.callToAction} />
          </span>
        </div>

        <div aria-hidden className="flex justify-center gap-2">
          {LOCALE_SAMPLES.map(({ locale }, localeIndex) => (
            <LocaleKey
              key={locale}
              locale={locale}
              isActive={localeIndex === stageIndex}
            />
          ))}
        </div>
      </div>
    </section>
  );
};
