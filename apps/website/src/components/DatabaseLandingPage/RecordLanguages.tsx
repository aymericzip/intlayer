import { Button } from '@intlayer/design-system/button';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  CircleAlert,
  LoaderCircle,
  type IconComponent,
  PenLine,
  Sparkles,
} from '@intlayer/design-system/icons';
import { cn } from '@intlayer/design-system/utils';
import { type FC, type RefObject, useEffect, useReducer, useRef } from 'react';
import { useIntlayer } from 'react-intlayer';
import { LocaleKey } from '~/components/ProductLanding/layout';
import { Reveal } from '~/components/ProductLanding/motion';
import { useReducedMotion } from '~/motion';
import {
  getPendingLocales,
  INITIAL_TRANSLATIONS,
  RECORD_LOCALES,
  RECORD_TITLES,
  type RecordLocale,
  SOURCE_LOCALE,
  TITLE_KEYS,
  type TranslationStatus,
  translationsReducer,
} from './recordTranslations';

const LANGUAGE_NAMES: Record<RecordLocale, string> = {
  en: 'English',
  fr: 'Français',
  es: 'Español',
  de: 'Deutsch',
  ja: '日本語',
  ar: 'العربية',
  pt: 'Português',
};

const STATUS_ICONS: Record<TranslationStatus, IconComponent> = {
  source: PenLine,
  manual: Check,
  auto: Sparkles,
  pending: LoaderCircle,
  stale: CircleAlert,
};

/** Languages Auto Fill translates. */
const FILLED_LOCALE_COUNT = RECORD_LOCALES.filter(
  (locale) => INITIAL_TRANSLATIONS[locale].status === 'auto'
).length;

/** Time before Auto Fill writes the first language, then each other one. */
const FILL_DELAY = { first: 1200, next: 350 } as const;

type RecordLanguagesPanelProps = {
  /** Set to the scrolled list, to move it from outside. */
  scrollerRef?: RefObject<HTMLElement | null>;
};

/** The same record in every language, side by side: Auto Fill translates it. */
export const RecordLanguagesPanel: FC<RecordLanguagesPanelProps> = ({
  scrollerRef,
}) => {
  const { record } = useIntlayer('database-page');
  const [translations, dispatch] = useReducer(
    translationsReducer,
    INITIAL_TRANSLATIONS
  );
  const { titleKey: sourceTitleKey } = translations[SOURCE_LOCALE];
  const pendingLocales = getPendingLocales(translations);
  const pendingCount = pendingLocales.length;
  const [nextLocale] = pendingLocales;

  // Fills the waiting languages one by one
  useEffect(() => {
    if (!nextLocale) return;

    const isFirst = pendingCount === FILLED_LOCALE_COUNT;
    const timer = setTimeout(
      () => dispatch({ type: 'autoFill', locale: nextLocale }),
      isFirst ? FILL_DELAY.first : FILL_DELAY.next
    );

    return () => clearTimeout(timer);
  }, [nextLocale, pendingCount, sourceTitleKey]);

  return (
    <div className="@container">
      <fieldset
        aria-label={record.titleChoice.value}
        className="m-0 grid min-w-0 grid-cols-1 divide-y divide-text/15 border-0 border-t border-text/15 p-0 @3xl:grid-cols-3 @3xl:divide-x @3xl:divide-y-0 rtl:divide-x-reverse"
      >
        {TITLE_KEYS.map((titleKey) => {
          const isSelected = titleKey === sourceTitleKey;

          return (
            <button
              key={titleKey}
              type="button"
              aria-pressed={isSelected}
              onClick={() => dispatch({ type: 'writeSource', titleKey })}
              className={cn(
                'flex h-13 cursor-pointer items-center gap-3 px-4 text-start text-sm transition-colors outline-none focus-visible:ring-2 focus-visible:ring-text/60 focus-visible:ring-inset md:h-16 md:px-6 md:text-base',
                isSelected
                  ? 'bg-text/5 text-foreground'
                  : 'text-muted-foreground hover:bg-text/3 hover:text-foreground'
              )}
            >
              <span
                aria-hidden
                className={cn(
                  'size-2.5 shrink-0 border border-text/40 transition-colors',
                  isSelected && 'border-text bg-text'
                )}
              />
              <span lang="en" className="truncate">
                {RECORD_TITLES[titleKey].en}
              </span>
            </button>
          );
        })}
      </fieldset>

      <section
        ref={scrollerRef}
        aria-label={record.listLabel.value}
        // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex -- Scrolled with the keyboard
        tabIndex={0}
        className="overflow-x-auto border-y border-text/15 outline-none focus-visible:ring-2 focus-visible:ring-text/60 focus-visible:ring-inset"
      >
        <ul className="flex w-max divide-x divide-text/15 rtl:divide-x-reverse">
          {RECORD_LOCALES.map((locale) => {
            const { titleKey, status } = translations[locale];
            const StatusIcon = STATUS_ICONS[status];
            const isOutdated = status === 'pending' || status === 'stale';

            return (
              <li
                key={locale}
                className="flex h-68 w-68 shrink-0 flex-col p-4 md:h-80 md:w-80 md:p-6"
              >
                <span className="flex items-center gap-2 text-sm text-muted-foreground">
                  <LocaleKey
                    locale={locale}
                    isActive={locale === SOURCE_LOCALE}
                  />
                  {LANGUAGE_NAMES[locale]}
                </span>
                <span
                  key={titleKey}
                  lang={locale}
                  dir="auto"
                  className={cn(
                    'animate-in fade-in mt-6 text-2xl leading-snug font-medium transition-colors duration-500 motion-reduce:animate-none md:text-3xl md:leading-snug',
                    isOutdated ? 'text-text/40' : 'text-foreground'
                  )}
                >
                  {RECORD_TITLES[titleKey][locale]}
                </span>
                <span className="mt-auto flex min-h-8 items-center justify-between gap-2">
                  <span
                    className={cn(
                      'flex items-center gap-2 text-sm',
                      status === 'stale'
                        ? 'text-foreground'
                        : 'text-muted-foreground'
                    )}
                  >
                    <StatusIcon
                      aria-hidden
                      className={cn(
                        'size-4',
                        status === 'pending' &&
                          'animate-spin motion-reduce:animate-none'
                      )}
                    />
                    {record.status[status]}
                  </span>
                  {status === 'stale' && (
                    <Button
                      label={record.update.value}
                      variant="outline"
                      color="text"
                      size="sm"
                      onClick={() => dispatch({ type: 'writeManual', locale })}
                    >
                      {record.update}
                    </Button>
                  )}
                </span>
              </li>
            );
          })}
        </ul>
      </section>
      <p className="px-4 py-6 text-sm text-muted-foreground md:px-6 @3xl:px-12">
        {record.note}
      </p>
    </div>
  );
};

/** Section of the landing page about translations. */
export const RecordLanguages: FC = () => {
  const { record } = useIntlayer('database-page');
  const scrollerRef = useRef<HTMLElement>(null);
  const isMotionReduced = useReducedMotion();

  /** Moves by one column, in the reading direction. */
  const scrollByColumn = (step: 1 | -1) => {
    const scroller = scrollerRef.current;
    const column = scroller?.querySelector('li');
    if (!scroller || !column) return;

    const direction = getComputedStyle(scroller).direction === 'rtl' ? -1 : 1;

    scroller.scrollBy({
      left: step * direction * column.offsetWidth,
      behavior: isMotionReduced ? 'instant' : 'smooth',
    });
  };

  return (
    <section className="border-b border-neutral pt-20 md:pt-32">
      <Reveal className="mb-10 flex items-end justify-between gap-6 px-4 sm:px-6 md:mb-14 md:px-12">
        <div>
          <h2 className="max-w-3xl text-4xl leading-tight font-medium text-balance [word-break:auto-phrase] text-foreground md:text-6xl">
            {record.title}
          </h2>
          <p className="mt-4 max-w-xl text-lg leading-relaxed text-muted-foreground">
            {record.description}
          </p>
        </div>
        <div className="hidden shrink-0 gap-2 md:flex">
          <Button
            label={record.previous.value}
            Icon={ArrowLeft}
            variant="outline"
            color="text"
            size="icon-lg"
            iconClassName="rtl:rotate-180"
            onClick={() => scrollByColumn(-1)}
          />
          <Button
            label={record.next.value}
            Icon={ArrowRight}
            variant="outline"
            color="text"
            size="icon-lg"
            iconClassName="rtl:rotate-180"
            onClick={() => scrollByColumn(1)}
          />
        </div>
      </Reveal>
      <RecordLanguagesPanel scrollerRef={scrollerRef} />
    </section>
  );
};
