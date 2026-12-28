import { MagneticButton } from '@intlayer/design-system/button';
import { Plus } from '@intlayer/design-system/icons';
import { EmptyState } from '@intlayer/design-system/studio';
import type { FC } from 'react';
import { useIntlayer } from 'react-intlayer';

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
      glyph="flask"
      title={list.emptyState.title}
      description={list.emptyState.description}
    >
      {canWrite && (
        <MagneticButton
          color="text"
          Icon={Plus}
          label={actions('create').value}
          onClick={onCreate}
        >
          {actions('create')}
        </MagneticButton>
      )}
    </EmptyState>
  );
};
