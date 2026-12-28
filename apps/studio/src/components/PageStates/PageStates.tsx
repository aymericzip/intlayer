import { MagneticButton } from '@intlayer/design-system/button';
import { RotateCcw } from '@intlayer/design-system/icons';
import { EmptyState } from '@intlayer/design-system/studio';
import type { ComponentProps, FC } from 'react';
import { useIntlayer } from 'react-intlayer';

type PageErrorProps = {
  /** Retries the failed request. Without it, no button is shown. */
  onRetry?: () => void;
  /** `sm` fits a section, `md` fills a page or a list. */
  size?: ComponentProps<typeof EmptyState>['size'];
};

/**
 * Error state of a dashboard page, with a retry button. The
 * same message everywhere: the backend message is toasted.
 */
export const PageError: FC<PageErrorProps> = ({ onRetry, size }) => {
  const { errorTitle, errorDescription, retry } = useIntlayer('page-states');

  return (
    <EmptyState
      role="alert"
      glyph="warning"
      size={size}
      title={errorTitle}
      description={errorDescription}
    >
      {onRetry && (
        <MagneticButton
          label={retry.value}
          variant="outline"
          color="text"
          size="sm"
          Icon={RotateCcw}
          onClick={onRetry}
        >
          {retry}
        </MagneticButton>
      )}
    </EmptyState>
  );
};
