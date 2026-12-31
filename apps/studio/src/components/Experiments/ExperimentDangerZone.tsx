import type { ExperimentAPI } from '@intlayer/backend-contract/experiment';
import {
  useDeleteExperimentResults,
  useSession,
} from '@intlayer/design-system/api';
import type { FC } from 'react';
import { useIntlayer } from 'react-intlayer';
import { DeleteDataCard } from '#components/Dashboard/AnalyticsDangerZone/DeleteDataCard';

type ExperimentDangerZoneProps = { experiment: ExperimentAPI };

/** Deletes the results of an experiment, for the project administrators. */
export const ExperimentDangerZone: FC<ExperimentDangerZoneProps> = ({
  experiment,
}) => {
  const { data, typeExperimentKey } = useIntlayer('analytics-danger-zone');
  const { session } = useSession();
  const { mutate: deleteResults, isPending } = useDeleteExperimentResults();

  if (!session?.permissions?.includes('experiment:admin')) return null;

  return (
    <DeleteDataCard
      title={data.experiment.title}
      description={data.experiment.description}
      confirmation={{
        expected: experiment.key,
        label: (name) => typeExperimentKey({ name }),
      }}
      isLoading={isPending}
      onDelete={(onDeleted) =>
        deleteResults(experiment.key, { onSuccess: onDeleted })
      }
    />
  );
};
