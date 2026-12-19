import { Container } from '@intlayer/design-system/container';
import { ShieldX, Table2 } from 'lucide-react';
import type { FC, ReactNode } from 'react';
import { useIntlayer } from 'react-intlayer';
import { EmptyState } from '#components/EmptyState/EmptyState';

type DatabaseEmptyProps = {
  title: ReactNode;
  children?: ReactNode;
};

/** Empty state of a page or a list (UI-03). */
export const DatabaseEmpty: FC<DatabaseEmptyProps> = ({ title, children }) => (
  <EmptyState Icon={Table2} title={title} description={children} />
);

/** Page shown without `databaseSchema:read`, opened by URL (UI-80). */
export const DatabaseAccessDenied: FC = () => {
  const { accessDenied } = useIntlayer('database-common');

  return (
    <div className="flex flex-1 items-center justify-center p-10">
      <Container
        roundedSize="xl"
        border
        borderColor="neutral"
        padding="lg"
        className="max-w-md items-center gap-3 text-center"
        role="alert"
      >
        <ShieldX className="size-8 text-neutral" aria-hidden="true" />
        <h2 className="text-lg font-semibold">{accessDenied.title}</h2>
        <p className="text-sm text-neutral">{accessDenied.description}</p>
      </Container>
    </div>
  );
};
