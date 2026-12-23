import { SmartTable } from '@intlayer/design-system/table';
import type { FC } from 'react';
import { isMainIntlayerLib, type LibInfo } from './constants';
import { LibLogo } from './LibLogo';
import type { MetricTab } from './MetricTabs';

type BenchmarkTableProps = {
  libraries: LibInfo[];
  metrics: Pick<MetricTab, 'metric' | 'label'>[];
  /** Value of a metric for a library, `null` when it was not measured. */
  getValue: (metric: MetricTab['metric'], libraryId: string) => number | null;
  formatNumber: (value: number) => string;
  libraryLabel: string;
};

/** Every metric of the visible libraries. */
export const BenchmarkTable: FC<BenchmarkTableProps> = ({
  libraries,
  metrics,
  getValue,
  formatNumber,
  libraryLabel,
}) => (
  <div className="overflow-x-auto text-xs">
    <SmartTable isInteractive displayModal>
      <thead>
        <tr>
          <th scope="col" className="p-2 text-start font-semibold">
            {libraryLabel}
          </th>
          {metrics.map(({ metric, label }) => (
            <th
              key={metric.id}
              scope="col"
              className="p-2 text-end font-semibold"
            >
              {label} ({metric.unit})
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {libraries.map(({ id, name }) => (
          <tr
            key={id}
            className={isMainIntlayerLib(id) ? 'font-semibold' : 'font-normal'}
          >
            <th
              scope="row"
              className="p-2 text-start [font-weight:inherit] whitespace-nowrap"
            >
              <span className="flex items-center gap-2">
                <LibLogo id={id} />
                <bdi>{name}</bdi>
              </span>
            </th>
            {metrics.map(({ metric }) => {
              const value = getValue(metric, id);

              return (
                <td key={metric.id} className="p-2 text-end tabular-nums">
                  {value === null ? '–' : formatNumber(value)}
                </td>
              );
            })}
          </tr>
        ))}
      </tbody>
    </SmartTable>
  </div>
);
