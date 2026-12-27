import { AnimatedNumber } from '@intlayer/design-system/animated-number';
import type { useGetProjectInsights } from '@intlayer/design-system/api';
import { Button } from '@intlayer/design-system/button';
import { ChevronDown, ChevronUp } from '@intlayer/design-system/icons';
import { MaxHeightSmoother } from '@intlayer/design-system/max-height-smoother';
import { LocaleCompletionRow } from '@intlayer/design-system/studio';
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
  const { showAll, showLess, defaultTag, missingSuffix } =
    useIntlayer('dashboard-overview');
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
      locale={localeInsight.locale}
      localeName={getLocaleName(localeInsight.locale, locale)}
      tag={localeInsight.isDefault && defaultTag}
      completionRate={localeInsight.completionRate}
      missing={
        localeInsight.missingKeys > 0 && (
          <>
            <AnimatedNumber value={localeInsight.missingKeys} /> {missingSuffix}
          </>
        )
      }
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
