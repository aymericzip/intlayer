import type {
  ExperimentAPI,
  ExperimentHistoryEntry,
} from '@intlayer/backend-contract/experiment';
import { useGetExperimentHistory } from '@intlayer/design-system/api';
import { History } from 'lucide-react';
import type { FC, ReactNode } from 'react';
import { useIntlayer, useLocale } from 'react-intlayer';
import {
  DataTableCell,
  DataTableContainer,
  DataTableHeaderCell,
  DataTableStaticRow,
} from '#components/Dashboard/DictionaryListDashboard/DataTableElements';
import { DATA_TABLE_CLASS_NAMES } from '#components/Dashboard/DictionaryListDashboard/dataTableStyles';
import { EmptyState } from '#components/EmptyState/EmptyState';
import { PageError } from '#components/PageStates/PageStates';
import { ExperimentTableSkeleton } from './ExperimentSkeletons';
import { ExperimentStatusTag } from './ExperimentStatusTag';
import { formatRate, isExperimentStatus } from './utils/experimentUtils';

/** Value recorded by a change, in the form the other tabs show it. */
const HistoryValue: FC<{
  kind: ExperimentHistoryEntry['kind'];
  value: string;
}> = ({ kind, value }) => {
  const { locale } = useLocale();

  if (kind === 'status' && isExperimentStatus(value)) {
    return <ExperimentStatusTag status={value} />;
  }

  // Saved as a share (`0.8`) and as a list of weights (`1,3`)
  const text =
    kind === 'allocation' && Number.isFinite(Number(value))
      ? formatRate(Number(value), locale)
      : kind === 'weights'
        ? value.split(',').join(' / ')
        : value;

  return (
    <code dir="ltr" className="text-text">
      {text}
    </code>
  );
};

/** Before and after of a change, or the target it touched. */
const HistoryDetails: FC<{ entry: ExperimentHistoryEntry }> = ({ entry }) => {
  const { kind, from, to, target } = entry;
  const details: ReactNode[] = [];

  if (target !== undefined) {
    details.push(
      <code key="target" dir="ltr">
        {target}
      </code>
    );
  }
  if (from !== undefined) {
    details.push(<HistoryValue key="from" kind={kind} value={from} />);
  }
  if (from !== undefined && to !== undefined) {
    details.push(
      <span key="arrow" aria-hidden className="text-neutral rtl:-scale-x-100">
        →
      </span>
    );
  }
  if (to !== undefined) {
    details.push(<HistoryValue key="to" kind={kind} value={to} />);
  }

  return <span className="flex items-center gap-2">{details}</span>;
};

/** Status, weight, allocation, content and promotion changes, newest first. */
export const ExperimentHistoryView: FC<{ experiment: ExperimentAPI }> = ({
  experiment,
}) => {
  const { locale } = useLocale();
  const { history } = useIntlayer('experiments-dashboard');
  const historyQuery = useGetExperimentHistory(experiment.key);
  const dateFormat = new Intl.DateTimeFormat(locale, {
    dateStyle: 'medium',
    timeStyle: 'short',
  });

  if (historyQuery.isPending)
    return <ExperimentTableSkeleton columnCount={3} />;

  if (historyQuery.isError) {
    return (
      <div className="flex flex-1 flex-col px-4 md:px-10">
        <PageError onRetry={() => historyQuery.refetch()} />
      </div>
    );
  }

  const entries = [...(historyQuery.data?.data ?? [])].sort(
    (a, b) => Date.parse(b.at) - Date.parse(a.at)
  );

  if (entries.length === 0) {
    return <EmptyState Icon={History} title={history.empty} />;
  }

  return (
    <div className="px-4 pb-10 md:px-10">
      <DataTableContainer>
        <thead>
          <tr className={DATA_TABLE_CLASS_NAMES.headerRow}>
            <DataTableHeaderCell scope="col">
              {history.columns.change}
            </DataTableHeaderCell>
            <DataTableHeaderCell scope="col" className="w-full">
              {history.columns.details}
            </DataTableHeaderCell>
            <DataTableHeaderCell scope="col">
              {history.columns.date}
            </DataTableHeaderCell>
          </tr>
        </thead>
        <tbody>
          {entries.map((entry) => (
            <DataTableStaticRow key={entry.id}>
              <DataTableCell className="font-medium text-text">
                {history.kinds[entry.kind]}
              </DataTableCell>
              <DataTableCell>
                <HistoryDetails entry={entry} />
              </DataTableCell>
              <DataTableCell className="text-neutral">
                <time dateTime={entry.at}>
                  {dateFormat.format(new Date(entry.at))}
                </time>
              </DataTableCell>
            </DataTableStaticRow>
          ))}
        </tbody>
      </DataTableContainer>
    </div>
  );
};
