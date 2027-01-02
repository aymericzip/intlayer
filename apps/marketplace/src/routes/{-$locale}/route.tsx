import { Marketplace_Origin } from '@intlayer/design-system/routes';
import { createFileRoute, notFound, Outlet } from '@tanstack/react-router';
import {
  defaultLocale,
  getIntlayer,
  getLocalizedUrl,
  getOgLocale,
  validatePrefix,
} from 'intlayer';
import type { FC } from 'react';
import { Footer } from '#components/Footer';
import { Navbar } from '#components/Navbar';
import { useSessionRouterListener } from '#hooks/useSessionRouterListener.ts';
import { getOgImageUrl } from '#utils/ogImage';

const LocaleLayout: FC = () => {
  useSessionRouterListener();

  return (
    <div className="relative flex min-h-screen flex-col">
      <Navbar />
      <main className="relative flex w-full flex-1 flex-col">
        <Outlet />
      </main>
      <Footer />
    </div>
  );
};

export const Route = createFileRoute('/{-$locale}')({
  beforeLoad: ({ params }) => {
    const { localePrefix } = validatePrefix(params.locale);

    // Not a declared locale (`/xx`, `/concept`): answer 404 in place
    if (localePrefix !== params.locale) throw notFound();
  },
  component: LocaleLayout,
  loader: async ({ params }) => ({
    content: await getIntlayer('locale-metadata', params.locale),
  }),
  staleTime: Infinity,
  head: ({ params, loaderData }) => {
    if (!loaderData) return {};

    const { title, description, keywords, openGraph } = loaderData.content;
    const ogImage = getOgImageUrl({
      title: openGraph?.title ?? title,
      locale: params.locale,
    });

    return {
      meta: [
        { title },
        {
          name: 'description',
          content: description,
        },
        {
          name: 'keywords',
          content: Array.isArray(keywords)
            ? keywords.join(', ')
            : String(keywords),
        },
        {
          property: 'og:locale',
          content: getOgLocale(params.locale ?? defaultLocale),
        },
        { property: 'og:title', content: openGraph?.title ?? title },
        { property: 'og:description', content: description },
        {
          property: 'og:url',
          content: getLocalizedUrl(
            import.meta.env.VITE_MARKETPLACE_URL || Marketplace_Origin,
            params.locale
          ),
        },
        { property: 'og:image', content: ogImage },
        { name: 'twitter:title', content: title },
        { name: 'twitter:description', content: description },
        { name: 'twitter:image', content: ogImage },
      ],
    };
  },
});
