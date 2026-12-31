import type { AnalyticsDataset } from '@intlayer/backend-contract/analytics';
import {
  useDeleteAnalyticsData,
  useSession,
} from '@intlayer/design-system/api';
import { SETTINGS_WIDTH_CLASS_NAME } from '@intlayer/design-system/studio';
import { cn } from '@intlayer/design-system/utils';
import type { FC } from 'react';
import { useIntlayer } from 'react-intlayer';
import { DeleteDataCard } from './DeleteDataCard';

const DATASETS: AnalyticsDataset[] = [
  'audience',
  'signals',
  'content',
  'experiments',
];

/** Data each card deletes, in display order. */
const DELETIONS: {
  id: AnalyticsDataset | 'all';
  datasets: AnalyticsDataset[];
}[] = [
  ...DATASETS.map((dataset) => ({ id: dataset, datasets: [dataset] })),
  { id: 'all', datasets: DATASETS },
];

/**
 * Danger zone of the Analytics page: deletes the collected data of the project,
 * by kind or all at once. For its administrators only.
 */
export const AnalyticsDangerZone: FC = () => {
  const { data, typeProjectName } = useIntlayer('analytics-danger-zone');
  const { session } = useSession();
  const { mutate: deleteData, isPending } = useDeleteAnalyticsData();

  return (
    <section className={cn(SETTINGS_WIDTH_CLASS_NAME, 'flex flex-col gap-4')}>
      {DELETIONS.map(({ id, datasets }) => (
        <DeleteDataCard
          key={id}
          title={data[id].title}
          description={data[id].description}
          confirmation={{
            expected: session?.project?.name ?? '',
            label: (name) => typeProjectName({ name }),
          }}
          isLoading={isPending}
          onDelete={(onDeleted) =>
            deleteData({ datasets }, { onSuccess: onDeleted })
          }
        />
      ))}
    </section>
  );
};
