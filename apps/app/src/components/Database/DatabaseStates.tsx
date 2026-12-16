import { Button } from '@intlayer/design-system/button';
import { Container } from '@intlayer/design-system/container';
import { Loader } from '@intlayer/design-system/loader';
import { RotateCcw, ShieldX, Table2 } from 'lucide-react';
import type { FC, ReactNode } from 'react';
import { useIntlayer } from 'react-intlayer';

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
  /** Retries the failed request. */
  onRetry: () => void;
};

/** Error state with a retry button (UI-03). The backend message is toasted. */
export const DatabaseError: FC<DatabaseErrorProps> = ({ onRetry }) => {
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
      <p className="font-medium">{states.errorTitle}</p>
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
  <div className="flex flex-col items-center gap-6 py-16 text-center">
    <Table2 className="mb-2 size-8 text-neutral" aria-hidden />
    <p className="text-lg font-medium">{title}</p>
    {children}
  </div>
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
