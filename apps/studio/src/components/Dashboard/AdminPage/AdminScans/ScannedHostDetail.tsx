import type { GetScannedHostResult } from '@intlayer/backend-contract/scan';
import { useGetScannedHost } from '@intlayer/design-system/api';
import { Table } from '@intlayer/design-system/table';
import type { FC } from 'react';
import { useIntlayer } from 'react-intlayer';
import { useDate } from 'react-intlayer/format';
import { EmptyState } from '#components/EmptyState/EmptyState';
import { PageError } from '#components/PageStates/PageStates';
import { DataTableSkeleton } from '../../DictionaryListDashboard/DataTableSkeleton';
import { TechnologyTags } from './TechnologyTags';

/** Scan history of a host: one row per stored scan, newest first. */
export const ScannedHostDetail: FC<{ host: string }> = ({ host }) => {
  const formatDate = useDate();
  const { scanHeaders, sources, noData } = useIntlayer('scans-admin-page');
  const { data, error, isFetching, refetch } = useGetScannedHost({ host });

  const scannedHost = (data as GetScannedHostResult | undefined)?.data;

  if (error) {
    return <PageError size="sm" onRetry={() => refetch()} />;
  }

  if (!scannedHost) {
    return isFetching ? (
      <DataTableSkeleton
        columnIds={['page', 'source', 'score', 'stack', 'scannedAt']}
        rowCount={4}
        className="p-4"
      />
    ) : (
      <EmptyState size="sm" glyph="scan" title={noData} />
    );
  }

  return (
    <div className="overflow-x-auto p-4">
      <Table className="w-full border-separate border-spacing-0 text-sm">
        <thead>
          <tr className="text-start text-neutral">
            <th className="px-3 py-2 font-medium">{scanHeaders.page}</th>
            <th className="px-3 py-2 font-medium">{scanHeaders.source}</th>
            <th className="px-3 py-2 text-end font-medium">
              {scanHeaders.score}
            </th>
            <th className="px-3 py-2 font-medium">{scanHeaders.stack}</th>
            <th className="px-3 py-2 font-medium">{scanHeaders.scannedAt}</th>
          </tr>
        </thead>
        <tbody>
          {scannedHost.scans.map((scan) => (
            <tr
              key={`${scan.url}-${scan.scannedAt}`}
              className="border-t border-neutral/20 align-top"
            >
              <td className="max-w-72 px-3 py-2">
                <a
                  href={scan.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="block truncate hover:underline"
                  title={scan.url}
                >
                  {new URL(scan.url).pathname}
                </a>
              </td>
              <td className="px-3 py-2 whitespace-nowrap">
                {sources[scan.source]}
              </td>
              <td className="px-3 py-2 text-end font-semibold">{scan.score}</td>
              <td className="px-3 py-2">
                <TechnologyTags technologies={scan.technologies} />
              </td>
              <td className="px-3 py-2 text-xs whitespace-nowrap text-neutral">
                {formatDate(scan.scannedAt, 'short')}
              </td>
            </tr>
          ))}
        </tbody>
      </Table>
    </div>
  );
};
