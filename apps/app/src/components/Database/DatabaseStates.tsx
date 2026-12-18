import { Button } from '@intlayer/design-system/button';
import { Container } from '@intlayer/design-system/container';
import { Loader } from '@intlayer/design-system/loader';
import { RotateCcw, ShieldX, Table2 } from 'lucide-react';
import type { FC, ReactNode } from 'react';
import { useIntlayer } from 'react-intlayer';
import { EmptyState } from '#components/EmptyState/EmptyState';

/** Loading state of a database page (UI-03). */
export const DatabaseLoading: FC = () => (
  <div
    className="flex min-h-40 flex-1 items-center justify-center"
    aria-busy="true"
  >
    <Loader />
  </div>
);

type DatabaseErrorProps = {
  title?: ReactNode;
  /** Retries the failed request. */
  onRetry: () => void;
};

/** Error state with a retry button (UI-03). The backend message is toasted. */
export const DatabaseError: FC<DatabaseErrorProps> = ({ onRetry, title }) => {
  const { states, actions } = useIntlayer('database-common');

  return (
    <Container
      roundedSize="xl"
      border
      borderColor="error"
      padding="lg"
      className="items-center gap-4 text-center"
      role="alert"
    >
      <p className="font-medium">{title ?? states.errorTitle}</p>
      <p className="text-sm text-neutral">{states.errorDescription}</p>
      <Button
        label={actions.retry.value}
        variant="outline"
        color="text"
        Icon={RotateCcw}
        onClick={onRetry}
      >
        {actions.retry}
      </Button>
    </Container>
  );
};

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
