import { useMemo } from 'react';
import { useLocale } from 'react-intlayer';

type MonthStyle = 'long' | 'short';

/** Locale-aware formatters of the history charts. */
export const useHistoryFormat = () => {
  const { locale } = useLocale();

  return useMemo(() => {
    const createMonthFormat = (month: MonthStyle) =>
      new Intl.DateTimeFormat(locale, {
        month,
        year: month === 'long' ? 'numeric' : '2-digit',
        timeZone: 'UTC',
      });
    const monthFormats: Record<MonthStyle, Intl.DateTimeFormat> = {
      long: createMonthFormat('long'),
      short: createMonthFormat('short'),
    };
    const createUnitFormat = (unit: 'year' | 'month') =>
      new Intl.NumberFormat(locale, {
        style: 'unit',
        unit,
        unitDisplay: 'long',
      });
    const yearFormat = createUnitFormat('year');
    const monthCountFormat = createUnitFormat('month');
    const numberFormat = new Intl.NumberFormat(locale);
    const compactFormat = new Intl.NumberFormat(locale, {
      notation: 'compact',
      maximumFractionDigits: 1,
    });

    return {
      formatMonth: (monthIndex: number, style: MonthStyle): string =>
        monthFormats[style].format(
          Date.UTC(Math.floor(monthIndex / 12), monthIndex % 12)
        ),
      /** `3 years 2 months`, without the part that is zero. */
      formatDuration: (monthCount: number): string => {
        const years = Math.floor(monthCount / 12);
        const months = monthCount % 12;

        return [
          years > 0 && yearFormat.format(years),
          (months > 0 || years === 0) && monthCountFormat.format(months),
        ]
          .filter(Boolean)
          .join(' ');
      },
      formatNumber: (value: number): string => numberFormat.format(value),
      formatCompact: (value: number): string => compactFormat.format(value),
    };
  }, [locale]);
};
