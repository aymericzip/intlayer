import type { FC } from 'react';
import { useIntlayer } from 'react-intlayer';
import { isRouteErrorResponse } from 'react-router';
import { MessagePage } from './MessagePage';

/** Localized page of a 404, or of any other error with its stack in dev. */
export const ErrorPage: FC<{ error: unknown }> = ({ error }) => {
  const { notFound, unexpected } = useIntlayer('pages').error;
  const isNotFound = isRouteErrorResponse(error) && error.status === 404;
  const title = isNotFound ? notFound : unexpected;

  return (
    <MessagePage title={title}>
      {/* React moves them to `<head>`: a route that fails has no `meta` */}
      <title>{title.value}</title>
      <meta name="robots" content="noindex" />
      {import.meta.env.DEV && error instanceof Error && (
        <pre
          dir="ltr"
          className="mt-6 overflow-x-auto rounded-xl border border-border bg-card p-4 font-mono text-xs"
        >
          {error.stack}
        </pre>
      )}
    </MessagePage>
  );
};
