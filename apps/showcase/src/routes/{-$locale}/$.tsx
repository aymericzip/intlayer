import { createFileRoute, notFound } from '@tanstack/react-router';
import { NotFoundComponent } from './404';

/** Any unknown path under a locale: the 404 page, with a 404 status. */
export const Route = createFileRoute('/{-$locale}/$')({
  loader: () => {
    throw notFound();
  },
  notFoundComponent: NotFoundComponent,
});
