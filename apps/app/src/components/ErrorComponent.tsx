import { Button } from '@intlayer/design-system/button';
import { App_Home_Path } from '@intlayer/design-system/routes';
import type { ErrorComponentProps } from '@tanstack/react-router';
import { TriangleAlert } from 'lucide-react';
import type { ReactNode } from 'react';
import { useIntlayer } from 'react-intlayer';
import { Link } from '#components/Link/Link';

/** Recover from a route error without displaying technical details. */
export const ErrorComponent = ({
  reset,
  title,
}: ErrorComponentProps & { title?: ReactNode }) => {
  const content = useIntlayer('error-component');

  return (
    <main className="flex min-h-[60vh] flex-1 flex-col items-center justify-center gap-6 px-6 py-12 text-center">
      <TriangleAlert className="size-9 text-error" aria-hidden />
      <h1 className="text-2xl font-semibold text-text" role="alert">
        {title ?? content.somethingWentWrong}
      </h1>
      <div className="flex flex-wrap justify-center gap-3">
        <Button
          onClick={reset}
          type="button"
          color="text"
          label={content.tryAgainLabel.value}
        >
          {content.tryAgain}
        </Button>
        <Link
          to={App_Home_Path}
          label={content.backToHome.value}
          variant="button"
          color="text"
        >
          {content.backToHome}
        </Link>
      </div>
    </main>
  );
};
