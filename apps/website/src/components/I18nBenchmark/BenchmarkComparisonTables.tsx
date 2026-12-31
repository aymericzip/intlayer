import type { FC } from 'react';
import type { BenchmarkComparison } from './benchmarkComparison';

type BenchmarkComparisonTablesProps = {
  comparison: BenchmarkComparison | null | undefined;
};

/**
 * Figures of the benchmark as plain tables, present in the prerendered HTML.
 * The interactive chart loads in the browser and shows one metric at a time:
 * crawlers and screen readers compare the libraries from here.
 */
export const BenchmarkComparisonTables: FC<BenchmarkComparisonTablesProps> = ({
  comparison,
}) => {
  if (!comparison) return null;

  const { libraryLabel, metricLabels, frameworks } = comparison;

  return (
    <div className="relative">
      <div className="sr-only">
        {frameworks.map(({ framework, caption, measuredAt, rows }) => (
          <table key={framework}>
            <caption>
              {caption}
              {measuredAt && (
                <>
                  {' '}
                  <time dateTime={measuredAt}>{measuredAt.slice(0, 10)}</time>
                </>
              )}
            </caption>
            <thead>
              <tr>
                <th scope="col">{libraryLabel}</th>
                {metricLabels.map((metricLabel) => (
                  <th key={metricLabel} scope="col">
                    {metricLabel}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map(({ id, name, version, values }) => (
                <tr key={id}>
                  <th scope="row">
                    <bdi>{version ? `${name} ${version}` : name}</bdi>
                  </th>
                  {values.map((value, index) => (
                    <td key={metricLabels[index]}>{value ?? '–'}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        ))}
      </div>
    </div>
  );
};
