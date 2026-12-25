import { useCheckAnalyticsSetup } from '@intlayer/design-system/api';
import { Button } from '@intlayer/design-system/button';
import { cn } from '@intlayer/design-system/utils';
import type { FC } from 'react';
import { useIntlayer } from 'react-intlayer';

/**
 * Button checking that the live application sends analytics events: the
 * backend visits it, so nothing has to be added to the application.
 */
export const AnalyticsSetupTest: FC = () => {
  const { testButton, testing, statuses, failed } = useIntlayer(
    'analytics-setup-test'
  );
  const {
    mutate: checkSetup,
    data,
    isPending,
    isError,
  } = useCheckAnalyticsSetup();
  const status = data?.data?.status;

  return (
    <div className="mt-2 flex flex-col items-center gap-3">
      <Button
        variant="outline"
        color="text"
        size="sm"
        label={testButton.value}
        isLoading={isPending}
        onClick={() => checkSetup()}
      >
        {testButton}
      </Button>
      <output
        className={cn(
          'max-w-xl text-sm text-balance text-neutral',
          !isPending && status === 'working' && 'text-success',
          !isPending && isError && 'text-error'
        )}
      >
        {isPending && testing}
        {!isPending && isError && failed}
        {!isPending && !isError && status && statuses[status]}
      </output>
    </div>
  );
};
