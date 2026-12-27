import { Button } from '@intlayer/design-system/button';
import { ListRestart } from '@intlayer/design-system/icons';
import { EmptyState } from '@intlayer/design-system/studio';
import type { FC, ReactNode } from 'react';
import { useIntlayer } from 'react-intlayer';

type NoResultsProps = {
  title: ReactNode;
  onReset?: () => void;
};

/** No matches for the current search or filters. */
export const NoResults: FC<NoResultsProps> = ({ title, onReset }) => {
  const { clearFilters } = useIntlayer('no-results');
  return (
    <EmptyState glyph="searchOff" title={title}>
      {onReset && (
        <Button
          color="text"
          variant="outline"
          size="sm"
          Icon={ListRestart}
          label={clearFilters.value}
          onClick={onReset}
        >
          {clearFilters}
        </Button>
      )}
    </EmptyState>
  );
};
