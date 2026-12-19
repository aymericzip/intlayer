import { Button } from '@intlayer/design-system/button';
import { Container } from '@intlayer/design-system/container';
import { Loader } from '@intlayer/design-system/loader';
import { RotateCcw } from 'lucide-react';
import type { FC, ReactNode } from 'react';
import { useIntlayer } from 'react-intlayer';

/** Loading state of a dashboard page. */
export const PageLoading: FC = () => (
  <div
    className="flex min-h-40 flex-1 items-center justify-center"
    aria-busy="true"
  >
    <Loader />
  </div>
);

type PageErrorProps = {
  title?: ReactNode;
  /** Retries the failed request. */
  onRetry: () => void;
};

/** Error state of a dashboard page, with a retry button. The backend message is toasted. */
export const PageError: FC<PageErrorProps> = ({ onRetry, title }) => {
  const { errorTitle, errorDescription, retry } = useIntlayer('page-states');

  return (
    <Container
      roundedSize="xl"
      border
      borderColor="error"
      padding="lg"
      className="items-center gap-4 text-center"
      role="alert"
    >
      <p className="font-medium">{title ?? errorTitle}</p>
      <p className="text-sm text-neutral">{errorDescription}</p>
      <Button
        label={retry.value}
        variant="outline"
        color="text"
        Icon={RotateCcw}
        onClick={onRetry}
      >
        {retry}
      </Button>
    </Container>
  );
};
