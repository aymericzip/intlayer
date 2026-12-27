import type {
  FunnelReport,
  FunnelSegment,
} from '@intlayer/backend-contract/analytics';
import { Button } from '@intlayer/design-system/button';
import { TriangleAlert } from '@intlayer/design-system/icons';
import {
  DATA_TABLE_CLASS_NAMES,
  DataTableCell,
  DataTableContainer,
  DataTableHeaderCell,
  DataTableStaticRow,
  InsightsSection,
} from '@intlayer/design-system/studio';
import { ChoiceTabs } from '@intlayer/design-system/tab-selector';
import { cn } from '@intlayer/design-system/utils';
import {
  countryToFlag,
  getCountryName,
  UNKNOWN_COUNTRY_CODE,
} from '@intlayer/design-system/world-map';
import { getLocaleName } from 'intlayer';
import { type FC, useState } from 'react';
import { useIntlayer, useLocale } from 'react-intlayer';
import { findWeakSteps, getRate } from './funnelUtils';

/** Rows listed: the next languages and countries have too few visits. */
const MAX_LISTED_ROWS = 25;

type FunnelBreakdownProps = {
  report: FunnelReport;
  segment: FunnelSegment | undefined;
  onSegmentChange: (segment: FunnelSegment | undefined) => void;
};

/** Name of a language or a country, in the display language. */
export const FunnelSegmentLabel: FC<{ segment: FunnelSegment }> = ({
  segment: { dimension, key },
}) => {
  const content = useIntlayer('analytics-funnels');
  const { locale } = useLocale();

  if (!key || key === UNKNOWN_COUNTRY_CODE) return <>{content.unknown}</>;
  if (dimension === 'locale') return <>{getLocaleName(key, locale)}</>;

  return (
    <>
      <span aria-hidden>{countryToFlag(key)}</span>{' '}
      {getCountryName(key, locale)}
    </>
  );
};

/** Conversion between the steps, for each language or country. */
export const FunnelBreakdown: FC<FunnelBreakdownProps> = ({
  report,
  segment,
  onSegmentChange,
}) => {
  const content = useIntlayer('analytics-funnels');
  const { locale } = useLocale();
  const [dimension, setDimension] =
    useState<FunnelSegment['dimension']>('locale');
  const rows = dimension === 'locale' ? report.byLocale : report.byCountry;
  const listedRows = rows.slice(0, MAX_LISTED_ROWS);
  const hasWeakStep = listedRows.some(
    (row) => findWeakSteps(row, rows).length > 0
  );
  const numberFormatter = new Intl.NumberFormat(locale);
  const percentFormatter = new Intl.NumberFormat(locale, {
    style: 'percent',
    maximumFractionDigits: 1,
  });
  const formatRate = (part = 0, total = 0): string => {
    const rate = getRate(part, total);
    return rate === null ? '—' : percentFormatter.format(rate);
  };

  return (
    <InsightsSection
      title={content.compareTitle}
      description={content.compareDescription}
      actions={
        <ChoiceTabs
          label={content.compareTitle.value}
          choices={[
            { value: 'locale', label: content.languages },
            { value: 'country', label: content.countries },
          ]}
          selected={dimension}
          onSelect={setDimension}
        />
      }
    >
      <DataTableContainer>
        <thead>
          <tr className={DATA_TABLE_CLASS_NAMES.headerRow}>
            <DataTableHeaderCell scope="col">
              {dimension === 'locale' ? content.languages : content.countries}
            </DataTableHeaderCell>
            <DataTableHeaderCell scope="col">
              {content.enteredLabel}
            </DataTableHeaderCell>
            {report.steps.slice(1).map(({ id }, index) => (
              <DataTableHeaderCell key={id} scope="col">
                <bdi dir="ltr">
                  {index + 1} → {index + 2}
                </bdi>
              </DataTableHeaderCell>
            ))}
            <DataTableHeaderCell scope="col">
              {content.conversionLabel}
            </DataTableHeaderCell>
          </tr>
        </thead>
        <tbody className="tabular-nums">
          {listedRows.map((row) => {
            const rowSegment: FunnelSegment = { dimension, key: row.key };
            const isSelected =
              segment?.dimension === dimension && segment.key === row.key;
            const weakSteps = findWeakSteps(row, rows);

            return (
              <DataTableStaticRow
                key={row.key}
                className={cn(isSelected && 'bg-card/60')}
              >
                <DataTableCell className="font-medium text-text">
                  <Button
                    label={content.limitTo.value}
                    title={content.limitTo.value}
                    variant="link"
                    color="text"
                    className="-ms-4"
                    aria-pressed={isSelected}
                    onClick={() =>
                      onSegmentChange(isSelected ? undefined : rowSegment)
                    }
                  >
                    <FunnelSegmentLabel segment={rowSegment} />
                  </Button>
                </DataTableCell>
                <DataTableCell>
                  {numberFormatter.format(row.visits[0] ?? 0)}
                </DataTableCell>
                {row.visits.slice(1).map((visits, index) => {
                  const isWeak = weakSteps.includes(index + 1);

                  return (
                    <DataTableCell
                      // oxlint-disable-next-line react/no-array-index-key -- one cell per step, in order
                      key={index}
                      className={cn(isWeak && 'font-medium text-error')}
                      title={isWeak ? content.weakLabel.value : undefined}
                    >
                      <span className="inline-flex items-center gap-1.5">
                        {formatRate(visits, row.visits[index])}
                        {isWeak && (
                          <>
                            <TriangleAlert className="size-3.5" aria-hidden />
                            <span className="sr-only">{content.weakLabel}</span>
                          </>
                        )}
                      </span>
                    </DataTableCell>
                  );
                })}
                <DataTableCell className="font-medium text-text">
                  {formatRate(row.visits.at(-1), row.visits[0])}
                </DataTableCell>
              </DataTableStaticRow>
            );
          })}
        </tbody>
      </DataTableContainer>
      {hasWeakStep && (
        <p className="flex items-center gap-1.5 text-xs text-neutral">
          <TriangleAlert className="size-3.5 shrink-0 text-error" aria-hidden />
          {content.weakLegend}
        </p>
      )}
    </InsightsSection>
  );
};
