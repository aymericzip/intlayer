import { useMemo } from 'react';
import { useLocale } from 'react-intlayer';
import { useNumber } from 'react-intlayer/format';

type MonthStyle = 'long' | 'short';

/** Locale-aware formatters of the history charts. */
export const useHistoryFormat = () => {
  const { locale } = useLocale();
  const formatNumber = useNumber();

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
    const formatUnit = (value: number, unit: 'year' | 'month'): string =>
      formatNumber(value, { style: 'unit', unit, unitDisplay: 'long' });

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
          years > 0 && formatUnit(years, 'year'),
          (months > 0 || years === 0) && formatUnit(months, 'month'),
        ]
          .filter(Boolean)
          .join(' ');
      },
      formatNumber: (value: number): string => formatNumber(value),
      formatCompact: (value: number): string =>
        formatNumber(value, {
          notation: 'compact',
          maximumFractionDigits: 1,
        }),
    };
  }, [locale, formatNumber]);
};
