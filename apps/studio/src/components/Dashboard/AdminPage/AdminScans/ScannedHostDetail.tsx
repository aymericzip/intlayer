import type { GetScannedHostResult } from '@intlayer/backend-contract/scan';
import { useGetScannedHost } from '@intlayer/design-system/api';
import type { FC } from 'react';
import { useIntlayer } from 'react-intlayer';
import { useDate } from 'react-intlayer/format';
import { EmptyState } from '#components/EmptyState/EmptyState';
import { PageError } from '#components/PageStates/PageStates';
import {
  DataTableCell,
  DataTableContainer,
  DataTableHeaderCell,
  DataTableStaticRow,
} from '../../DictionaryListDashboard/DataTableElements';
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
      />
    ) : (
      <EmptyState size="sm" glyph="scan" title={noData} />
    );
  }

  return (
    <DataTableContainer>
      <thead>
        <tr>
          <DataTableHeaderCell>{scanHeaders.page}</DataTableHeaderCell>
          <DataTableHeaderCell>{scanHeaders.source}</DataTableHeaderCell>
          <DataTableHeaderCell>{scanHeaders.score}</DataTableHeaderCell>
          <DataTableHeaderCell>{scanHeaders.stack}</DataTableHeaderCell>
          <DataTableHeaderCell>{scanHeaders.scannedAt}</DataTableHeaderCell>
        </tr>
      </thead>
      <tbody>
        {scannedHost.scans.map((scan) => (
          <DataTableStaticRow key={`${scan.url}-${scan.scannedAt}`}>
            <DataTableCell>
              <a
                href={scan.url}
                target="_blank"
                rel="noopener noreferrer"
                className="block max-w-60 truncate text-text hover:underline"
                title={scan.url}
                dir="ltr"
              >
                {new URL(scan.url).pathname}
              </a>
            </DataTableCell>
            <DataTableCell>{sources[scan.source]}</DataTableCell>
            <DataTableCell className="font-semibold text-text tabular-nums">
              {scan.score}
            </DataTableCell>
            <DataTableCell>
              <TechnologyTags
                technologies={scan.technologies}
                className="w-max max-w-sm"
              />
            </DataTableCell>
            <DataTableCell className="text-neutral">
              {formatDate(scan.scannedAt, 'short')}
            </DataTableCell>
          </DataTableStaticRow>
        ))}
      </tbody>
    </DataTableContainer>
  );
};
