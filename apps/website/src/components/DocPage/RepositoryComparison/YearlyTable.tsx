import type { FC, ReactNode } from 'react';
import type { NamedSeries } from '~/utils/monthlySeries';
import { getYearlyValues } from './historyData';

type YearlyTableProps = {
  histories: NamedSeries[];
  isCumulative: boolean;
  caption: ReactNode;
  libraryLabel: ReactNode;
};

/** The history as a plain table, for crawlers and screen readers. */
export const YearlyTable: FC<YearlyTableProps> = ({
  histories,
  isCumulative,
  caption,
  libraryLabel,
}) => {
  const { years, rows } = getYearlyValues(histories, isCumulative);

  return (
    <div className="relative">
      <div className="sr-only">
        <table>
          <caption>{caption}</caption>
          <thead>
            <tr>
              <th scope="col">{libraryLabel}</th>
              {years.map((year) => (
                <th key={year} scope="col">
                  {year}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map(({ name, valueByYear }) => (
              <tr key={name}>
                <th scope="row">
                  <bdi>{name}</bdi>
                </th>
                {years.map((year) => (
                  <td key={year}>{valueByYear.get(year) ?? '–'}</td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};
