'use client';

import { useEasedLoopPause } from '@hooks/useEasedLoopPause';
import { cn } from '@utils/cn';
import { getHTMLTextDir, getLocaleName, type Locale } from 'intlayer';
import {
  type FC,
  type HTMLAttributes,
  startTransition,
  useEffect,
  useState,
} from 'react';
import { Flag } from '../Flags/Flag';
import {
  FLAG_GROUP_COUNT,
  getFlagGroupLocales,
} from '../Flags/getFlagGroupLocales';

const shuffleArray = (array: string[], limit?: number) => {
  const shuffled = [...array];

  for (let i = shuffled.length - 1; i > 0; i--) {
    const randomIndex = Math.floor(Math.random() * (i + 1));

    const current = shuffled[i] as string;
    shuffled[i] = shuffled[randomIndex] as string;
    shuffled[randomIndex] = current;
  }

  return limit ? shuffled.slice(0, limit) : shuffled;
};

const LocalCard: FC<{ locale: string }> = ({ locale, ...props }) => (
  <div
    className="group z-10 mx-8 inline-flex shrink-0 scale-95 rounded-lg border transition-transform duration-300 hover:scale-100"
    {...props}
  >
    <div className="flex flex-row items-center gap-5 px-3 py-1">
      <Flag
        locale={locale as Locale}
        className="size-5 rounded-sm grayscale-50 transition duration-300 group-hover:grayscale-0"
        width={640}
        height={480}
        loading="lazy"
      />
      <span
        dir={getHTMLTextDir(locale as Locale)}
        lang={locale as Locale}
        className="flex text-nowrap"
      >
        {getLocaleName(locale as Locale)}
      </span>
    </div>
  </div>
);

export const LocalCardList: FC<{
  localeList: string[];
  className?: string;
}> = ({ localeList, className, ...props }) => {
  const loopRef = useEasedLoopPause<HTMLDivElement>();

  return (
    <div className="relative flex w-full overflow-hidden" {...props}>
      <div
        ref={loopRef}
        className={cn('inline-flex shrink-0 will-change-transform', className)}
      >
        {/* First set of cards */}
        {localeList.map((locale) => (
          <LocalCard key={`${locale}-first`} locale={locale} />
        ))}
        {/* Duplicate set for seamless loop */}
        {localeList.map((locale) => (
          <LocalCard key={`${locale}-second`} locale={locale} />
        ))}
      </div>
    </div>
  );
};

const NUM_OF_LOCALES = 15;

/**
 * Locales of one random flag group: every flag of the section then arrives
 * with a single request.
 */
const randomFlagGroupLocales = getFlagGroupLocales(
  Math.floor(Math.random() * FLAG_GROUP_COUNT)
);

const emptyArrayOfLocale: string[][] = Array.from({ length: 4 }, () => []);
const arrayOfLocale: string[][] = Array.from({ length: 4 }, () =>
  shuffleArray(randomFlagGroupLocales, NUM_OF_LOCALES)
);

export const LanguageSection: FC<HTMLAttributes<HTMLElement>> = ({
  className,
  ...props
}) => {
  const [localeList, setLocaleList] = useState(emptyArrayOfLocale);
  const [firstPart, secondPart, thirdPart, fourthPart] = localeList;

  useEffect(() => {
    startTransition(() => {
      setLocaleList(arrayOfLocale);
    });
  }, []);

  return (
    <section
      className={cn('w-full overflow-hidden py-3', className)}
      {...props}
    >
      <div className="relative flex w-full flex-col gap-5 mask-[linear-gradient(to_right,transparent_0,black_170px,black_calc(100%-170px),transparent_100%)] py-3">
        <LocalCardList localeList={firstPart!} className="horizontal-loop-1" />
        <LocalCardList localeList={secondPart!} className="horizontal-loop-2" />
        <LocalCardList localeList={thirdPart!} className="horizontal-loop-1" />
        <LocalCardList localeList={fourthPart!} className="horizontal-loop-2" />
      </div>
    </section>
  );
};
