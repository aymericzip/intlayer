import { Button } from '@intlayer/design-system/button';
import { useIsMounted } from '@intlayer/design-system/hooks';
import { ArrowDown, Pause, Play } from '@intlayer/design-system/icons';
import { Website_Doc_CLI_Fill_Path } from '@intlayer/design-system/routes';
import { ChoiceTabs } from '@intlayer/design-system/tab-selector';
import { getHTMLTextDir, getLocaleName } from 'intlayer';
import { type FC, useEffect, useMemo, useRef, useState } from 'react';
import { useIntlayer, useLocale } from 'react-intlayer';
import { BackgroundLayout } from '~/components/BackgroundLayout';
import { EASE_OUT } from '~/components/ProductLanding/motion';
import { ProductAction } from '~/components/ProductLanding/ProductAction';
import { m, useInView, useReducedMotion } from '~/motion';
import { CommandLine } from './CommandLine';
import { getHeroCommand, getHeroSentences } from './heroSentences';

/** Time a sentence stays on screen, in milliseconds. */
const SENTENCE_DURATION = 3000;

/** Every sentence sits in the same cell, which keeps the tallest height. */
const SENTENCE_CELL =
  'col-start-1 row-start-1 text-start [word-break:auto-phrase]';

/** Opening screen: the title of the page, from language to language. */
export const HeroSection: FC = () => {
  const {
    title,
    description,
    documentation,
    tryIt,
    languages,
    pause,
    play,
    copyCommand,
  } = useIntlayer('translate-story').hero;
  const { locale: pageLocale } = useLocale();
  const sentences = useMemo(
    () =>
      getHeroSentences(
        pageLocale,
        title.value,
        getLocaleName(pageLocale, pageLocale)
      ),
    [pageLocale, title.value]
  );

  const sectionRef = useRef<HTMLElement>(null);
  const isInView = useInView(sectionRef);
  const isMotionReduced = useReducedMotion();
  const [activeLocale, setActiveLocale] = useState<string>(pageLocale);
  // Starts once mounted, so that the server markup matches
  const isMounted = useIsMounted();
  /** Choice of the visitor, over the motion preference. */
  const [isPlayingChoice, setIsPlayingChoice] = useState<boolean>();
  const isPlaying = isPlayingChoice ?? (isMounted && !isMotionReduced);

  const activeSentence =
    sentences.find(({ locale }) => locale === activeLocale) ?? sentences[0];

  useEffect(() => {
    if (!isPlaying || !isInView) return;

    const timeout = window.setTimeout(() => {
      const activeIndex = sentences.indexOf(activeSentence);
      setActiveLocale(sentences[(activeIndex + 1) % sentences.length].locale);
    }, SENTENCE_DURATION);

    return () => window.clearTimeout(timeout);
  }, [isPlaying, isInView, sentences, activeSentence]);

  return (
    <section
      ref={sectionRef}
      className="relative isolate px-4 pt-14 pb-16 sm:px-6 md:px-12 md:pt-20 lg:min-h-[calc(100svh-7rem)]"
    >
      <BackgroundLayout squaresSide="end" />
      <div className="mx-auto flex w-full max-w-[1500px] flex-col">
        <div className="grid text-5xl leading-[1.08] font-medium text-balance text-foreground sm:text-6xl md:text-8xl lg:text-[7rem] xl:text-[8rem]">
          {sentences.map(({ locale, sentence }) => (
            <span
              key={locale}
              aria-hidden
              dir={getHTMLTextDir(locale)}
              data-sentence={sentence}
              className={`${SENTENCE_CELL} invisible before:content-[attr(data-sentence)]`}
            />
          ))}
          <h1
            aria-label={sentences[0].sentence}
            lang={activeSentence.locale}
            dir={getHTMLTextDir(activeSentence.locale)}
            className={SENTENCE_CELL}
          >
            {activeSentence.sentence.split(' ').map((word, index, words) => (
              <span key={`${activeSentence.locale}-${word}`}>
                <m.span
                  className="inline-block"
                  initial={
                    activeLocale === pageLocale && !isPlaying
                      ? false
                      : { opacity: 0, y: '0.18em' }
                  }
                  animate={{ opacity: 1, y: 0 }}
                  transition={{
                    duration: 0.45,
                    delay: index * 0.05,
                    ease: EASE_OUT,
                  }}
                >
                  {word}
                </m.span>
                {index < words.length - 1 && ' '}
              </span>
            ))}
          </h1>
        </div>

        <div className="mt-8 flex items-center gap-x-3 md:mt-10">
          <Button
            type="button"
            variant="hoverable"
            size="icon-md"
            color="text"
            roundedSize="full"
            label={isPlaying ? pause.value : play.value}
            Icon={isPlaying ? Pause : Play}
            onClick={() => setIsPlayingChoice(!isPlaying)}
          />
          <ChoiceTabs
            label={languages.value}
            choices={sentences.map(({ locale, name }) => ({
              value: locale,
              label: name,
              locale,
            }))}
            selected={activeSentence.locale}
            onSelect={(locale) => {
              setIsPlayingChoice(false);
              setActiveLocale(locale);
            }}
          />
        </div>

        <div className="mt-10 grid gap-8 md:mt-14 lg:grid-cols-2 lg:items-end lg:gap-16">
          <div>
            <p className="max-w-xl text-lg leading-relaxed text-muted-foreground md:text-xl">
              {description}
            </p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <ProductAction
                to="#run"
                signal="try_it_click"
                label={tryIt.value}
              >
                <span className="flex items-center gap-2">
                  {tryIt}
                  <ArrowDown className="size-4" />
                </span>
              </ProductAction>
              <ProductAction
                isPrimary
                to={Website_Doc_CLI_Fill_Path}
                signal="documentation_click"
                label={documentation.value}
              >
                {documentation}
              </ProductAction>
            </div>
          </div>
          <CommandLine
            command={getHeroCommand(activeSentence.locale)}
            copyLabel={copyCommand.value}
            className="rounded-2xl border border-text/15 bg-background px-5 py-2.5 md:text-base"
          />
        </div>
      </div>
    </section>
  );
};
