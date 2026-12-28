import { MagneticButton } from '@intlayer/design-system/button';
import { RotateCw } from '@intlayer/design-system/icons';
import { App_Home_Path } from '@intlayer/design-system/routes';
import { UPPER_THIRD_CLASS_NAME } from '@intlayer/design-system/studio';
import { cn } from '@intlayer/design-system/utils';
import type { ErrorComponentProps } from '@tanstack/react-router';
import type { ReactNode } from 'react';
import { useIntlayer } from 'react-intlayer';
import { Link } from '#components/Link/Link';

type RouteErrorProps = ErrorComponentProps & { title?: ReactNode };

/**
 * Recover from a route error without displaying technical details. Both actions
 * load a new document: rendering again would fail on a module that did not load.
 */
export const ErrorComponent = ({ title }: RouteErrorProps) => {
  const { somethingWentWrong, description, reloadPage, backToHome } =
    useIntlayer('error-component');

  return (
    <main
      className={cn(
        UPPER_THIRD_CLASS_NAME,
        'min-h-[60vh] items-center px-6 py-12 text-center'
      )}
    >
      <div role="alert" className="flex flex-col items-center gap-3">
        <h1 className="text-3xl font-semibold text-balance text-text">
          {title ?? somethingWentWrong}
        </h1>
        <p className="max-w-md text-base text-pretty text-neutral">
          {description}
        </p>
      </div>
      <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
        <MagneticButton
          onClick={() => window.location.reload()}
          color="text"
          Icon={RotateCw}
          label={reloadPage.value}
        >
          {reloadPage}
        </MagneticButton>
        <Link
          to={App_Home_Path}
          reloadDocument
          label={backToHome.value}
          variant="button-outlined"
          color="text"
        >
          {backToHome}
        </Link>
      </div>
    </main>
  );
};
