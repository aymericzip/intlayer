import { AnimatedNumber } from '@intlayer/design-system/animated-number';
import type { useGetProjectInsights } from '@intlayer/design-system/api';
import { Button } from '@intlayer/design-system/button';
import { ChevronDown, ChevronUp } from '@intlayer/design-system/icons';
import { MaxHeightSmoother } from '@intlayer/design-system/max-height-smoother';
import { cn } from '@intlayer/design-system/utils';
import { getLocaleName } from 'intlayer';
import { type FC, useId, useState } from 'react';
import { useIntlayer, useLocale } from 'react-intlayer';
import { sortLocaleInsights } from './sortLocaleInsights';

type ProjectInsights = NonNullable<
  NonNullable<ReturnType<typeof useGetProjectInsights>['data']>['data']
>;
type LocaleInsight = ProjectInsights['localeInsights'][number];

/** Locales displayed before the "Show all" button. */
export const COLLAPSED_LOCALE_COUNT = 6;

const COMPLETION_FORMAT = { style: 'percent' } as const;

type LocaleCompletionRowProps = {
  localeInsight: LocaleInsight;
  /** Reserves the column of missing keys, so that the bars stay aligned. */
  hasMissingColumn: boolean;
  /** Makes the row focusable, and runs when it receives the focus. */
  onFocus?: () => void;
};

/** Completion of one locale: its name, a bar, then its figures. */
const LocaleCompletionRow: FC<LocaleCompletionRowProps> = ({
  localeInsight,
  hasMissingColumn,
  onFocus,
}) => {
  const { defaultTag, missingSuffix } = useIntlayer('dashboard-overview');
  const { locale } = useLocale();
  const { completionRate, isDefault, missingKeys } = localeInsight;
  const completion = `${Math.round(completionRate * 100)}%`;

  return (
    // oxlint-disable-next-line jsx-a11y/no-noninteractive-element-interactions -- the focus only reveals more rows, the button does the same
    <li
      // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex -- focusing a locale unfolds the list
      tabIndex={onFocus ? 0 : undefined}
      onFocus={onFocus}
      className={cn(
        'grid h-10 grid-cols-[minmax(0,10rem)_1fr_3rem] items-center gap-4 text-sm',
        hasMissingColumn
          ? 'sm:grid-cols-[minmax(0,16rem)_1fr_8rem_3rem]'
          : 'sm:grid-cols-[minmax(0,16rem)_1fr_3rem]',
        // Inset, so that the folding container does not clip it
        'rounded-lg outline-none focus-visible:ring-2 focus-visible:ring-text/30 focus-visible:ring-inset'
      )}
    >
      <span className="flex min-w-0 items-baseline gap-2">
        <span className="truncate text-text">
          {getLocaleName(localeInsight.locale, locale)}
        </span>
        <span dir="ltr" className="shrink-0 font-mono text-xs text-neutral">
          {localeInsight.locale}
        </span>
        {isDefault && (
          <span className="shrink-0 text-xs text-neutral max-sm:hidden">
            {defaultTag}
          </span>
        )}
      </span>
      <span className="h-1.5 overflow-hidden rounded-full bg-neutral/15">
        <span
          className="block h-full rounded-full bg-text/70"
          style={{ width: completion }}
        />
      </span>
      {hasMissingColumn && (
        <span className="truncate text-end text-xs text-warning tabular-nums max-sm:hidden">
          {missingKeys > 0 && (
            <>
              <AnimatedNumber value={missingKeys} /> {missingSuffix}
            </>
          )}
        </span>
      )}
      <span
        className={cn(
          'text-end tabular-nums',
          completionRate > 0 ? 'font-medium text-text' : 'text-neutral'
        )}
      >
        <AnimatedNumber value={completionRate} format={COMPLETION_FORMAT} />
      </span>
    </li>
  );
};

type LocaleCompletionListProps = {
  localeInsights: LocaleInsight[];
};

/**
 * Completion of every locale, the ones to work on first. Long lists are folded
 * behind a "Show all" button, and unfold when a locale receives the focus.
 */
export const LocaleCompletionList: FC<LocaleCompletionListProps> = ({
  localeInsights,
}) => {
  const { showAll, showLess } = useIntlayer('dashboard-overview');
  const { locale } = useLocale();
  const [isShowingAll, setIsShowingAll] = useState(false);
  const foldedListId = useId();

  const sortedInsights = sortLocaleInsights(localeInsights);
  const foldedInsights = sortedInsights.slice(COLLAPSED_LOCALE_COUNT);
  const hasMissingColumn = localeInsights.some(
    ({ missingKeys }) => missingKeys > 0
  );

  const renderRow = (localeInsight: LocaleInsight) => (
    <LocaleCompletionRow
      key={localeInsight.locale}
      localeInsight={localeInsight}
      hasMissingColumn={hasMissingColumn}
      onFocus={
        foldedInsights.length > 0 ? () => setIsShowingAll(true) : undefined
      }
    />
  );

  return (
    <div className="flex flex-col">
      <ul className="flex flex-col">
        {sortedInsights.slice(0, COLLAPSED_LOCALE_COUNT).map(renderRow)}
      </ul>

      {foldedInsights.length > 0 && (
        <>
          <MaxHeightSmoother
            isHidden={!isShowingAll}
            className="motion-reduce:transition-none"
          >
            {/* Stays mounted for the animation, out of reach while folded */}
            <ul
              id={foldedListId}
              className="flex flex-col"
              inert={!isShowingAll}
            >
              {foldedInsights.map(renderRow)}
            </ul>
          </MaxHeightSmoother>
          <Button
            variant="link"
            color="neutral"
            size="sm"
            className="mt-3 self-start px-0"
            IconRight={isShowingAll ? ChevronUp : ChevronDown}
            aria-expanded={isShowingAll}
            aria-controls={foldedListId}
            label={isShowingAll ? showLess.value : showAll.value}
            onClick={() => setIsShowingAll((previous) => !previous)}
          >
            {isShowingAll ? (
              showLess
            ) : (
              <>
                {showAll} ({localeInsights.length.toLocaleString(locale)})
              </>
            )}
          </Button>
        </>
      )}
    </div>
  );
};
