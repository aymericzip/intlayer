import { Button } from '@intlayer/design-system/button';
import { FlaskConical, Plus } from 'lucide-react';
import type { FC } from 'react';
import { useIntlayer } from 'react-intlayer';
import { EmptyState } from '#components/EmptyState/EmptyState';

type EmptyExperimentsProps = {
  canWrite: boolean;
  /** Opens the creation modal. */
  onCreate: () => void;
};

/** First experiment of the project: what it is, and where to start. */
export const EmptyExperiments: FC<EmptyExperimentsProps> = ({
  canWrite,
  onCreate,
}) => {
  const { list, actions } = useIntlayer('experiments-dashboard');

  return (
    <EmptyState
      Icon={FlaskConical}
      title={list.emptyState.title}
      description={list.emptyState.description}
    >
      {canWrite && (
        <Button
          color="text"
          Icon={Plus}
          label={actions('create').value}
          onClick={onCreate}
        >
          {actions('create')}
        </Button>
      )}
    </EmptyState>
  );
};
