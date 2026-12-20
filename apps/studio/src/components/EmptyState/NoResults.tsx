import { Button } from '@intlayer/design-system/button';
import { ListRestart, SearchX } from 'lucide-react';
import type { FC, ReactNode } from 'react';
import { useIntlayer } from 'react-intlayer';
import { EmptyState } from './EmptyState';

type NoResultsProps = {
  title: ReactNode;
  onReset?: () => void;
};

/** No matches for the current search or filters. */
export const NoResults: FC<NoResultsProps> = ({ title, onReset }) => {
  const { clearFilters } = useIntlayer('no-results');
  return (
    <EmptyState Icon={SearchX} title={title} className="px-4">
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
