import { Button } from '@intlayer/design-system/button';
import { RotateCw } from '@intlayer/design-system/icons';
import { Marketplace_Root_Path } from '@intlayer/design-system/routes';
import type { ErrorComponentProps } from '@tanstack/react-router';
import type { FC } from 'react';
import { useIntlayer } from 'react-intlayer';
import { Link } from '#components/Link/Link';

/**
 * Recover from a route error without displaying technical details. Both actions
 * load a new document: rendering again would fail on a module that did not load.
 */
export const ErrorComponent: FC<ErrorComponentProps> = () => {
  const { somethingWentWrong, description, reloadPage, backToHome } =
    useIntlayer('error-component');

  return (
    <main className="flex min-h-[60vh] flex-1 flex-col items-center px-6 py-12 text-center before:flex-1 after:flex-2">
      <div role="alert" className="flex flex-col items-center gap-4">
        <h1 className="text-4xl leading-[1.05] font-medium text-balance text-text md:text-5xl">
          {somethingWentWrong}
        </h1>
        <p className="max-w-md text-base leading-relaxed text-pretty text-muted-foreground">
          {description}
        </p>
      </div>
      <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
        <Button
          onClick={() => window.location.reload()}
          color="text"
          roundedSize="full"
          Icon={RotateCw}
          label={reloadPage.value}
        >
          {reloadPage}
        </Button>
        <Link
          to={Marketplace_Root_Path}
          reloadDocument
          label={backToHome.value}
          variant="button-outlined"
          roundedSize="full"
          color="text"
        >
          {backToHome}
        </Link>
      </div>
    </main>
  );
};
