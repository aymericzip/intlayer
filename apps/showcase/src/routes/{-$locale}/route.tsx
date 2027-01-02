import { createFileRoute, notFound, Outlet } from '@tanstack/react-router';
import { defaultLocale, getOgLocale, validatePrefix } from 'intlayer';
import { NotFoundComponent } from '#components/NotFoundComponent';

export const Route = createFileRoute('/{-$locale}')({
  beforeLoad: ({ params }) => {
    const { localePrefix } = validatePrefix(params.locale);

    // Not a declared locale (`/xx`, `/concept`): answer 404 in place
    if (localePrefix !== params.locale) throw notFound();
  },
  head: ({ params }) => ({
    meta: [
      {
        property: 'og:locale',
        content: getOgLocale(params.locale ?? defaultLocale),
      },
    ],
  }),
  component: Outlet,
  notFoundComponent: NotFoundComponent,
});
