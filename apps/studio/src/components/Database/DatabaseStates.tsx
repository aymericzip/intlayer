import type { FC, ReactNode } from 'react';
import { useIntlayer } from 'react-intlayer';
import { EmptyState } from '#components/EmptyState/EmptyState';

type DatabaseEmptyProps = {
  title: ReactNode;
  children?: ReactNode;
};

/** Empty state of a page or a list (UI-03). */
export const DatabaseEmpty: FC<DatabaseEmptyProps> = ({ title, children }) => (
  <EmptyState glyph="table" title={title} description={children} />
);

/** Page shown without `databaseSchema:read`, opened by URL (UI-80). */
export const DatabaseAccessDenied: FC = () => {
  const { accessDenied } = useIntlayer('database-common');

  return (
    <div role="alert" className="flex flex-1 items-center justify-center">
      <EmptyState
        glyph="shieldOff"
        title={accessDenied.title}
        description={accessDenied.description}
      />
    </div>
  );
};
