import type { ExperimentStatus } from '@intlayer/backend-contract/experiment';
import { Tag } from '@intlayer/design-system/tag';
import type { FC } from 'react';
import { useIntlayer } from 'react-intlayer';
import { EXPERIMENT_STATUS_COLOR } from './utils/experimentUtils';

/** Status of an experiment, colored by lifecycle stage. */
export const ExperimentStatusTag: FC<{ status: ExperimentStatus }> = ({
  status,
}) => {
  const { status: labels } = useIntlayer('experiments-dashboard');

  return (
    <Tag color={EXPERIMENT_STATUS_COLOR[status]} size="xs">
      {labels[status]}
    </Tag>
  );
};
