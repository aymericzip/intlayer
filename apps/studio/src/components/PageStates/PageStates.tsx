import { Button } from '@intlayer/design-system/button';
import { Container } from '@intlayer/design-system/container';
import { RotateCcw } from 'lucide-react';
import type { FC, ReactNode } from 'react';
import { useIntlayer } from 'react-intlayer';
import { UPPER_THIRD_CLASS_NAME } from '#components/EmptyState/upperThird';

type PageErrorProps = {
  title?: ReactNode;
  /** Retries the failed request. */
  onRetry: () => void;
};

/** Error state of a dashboard page, with a retry button. The backend message is toasted. */
export const PageError: FC<PageErrorProps> = ({ onRetry, title }) => {
  const { errorTitle, errorDescription, retry } = useIntlayer('page-states');

  return (
    <div className={UPPER_THIRD_CLASS_NAME}>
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
    </div>
  );
};
