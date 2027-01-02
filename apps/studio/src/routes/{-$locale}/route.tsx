import { createFileRoute, notFound, Outlet } from '@tanstack/react-router';
import {
  defaultLocale,
  getIntlayer,
  getLocalizedUrl,
  getOgLocale,
  validatePrefix,
} from 'intlayer';
import type { FC } from 'react';
import { useHotDataLoading } from '#hooks/useHotDataLoading.tsx';
import { useSessionRouterListener } from '#hooks/useSessionRouterListener.ts';
import { getOgImageUrl } from '#utils/ogImage';

const LocaleLayout: FC = () => {
  useHotDataLoading();
  useSessionRouterListener();

  return <Outlet />;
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

    const { title, description, keywords } = loaderData.content;
    const ogImage = getOgImageUrl({
      title,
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
          content: keywords.join(', '),
        },
        {
          property: 'og:locale',
          content: getOgLocale(params.locale ?? defaultLocale),
        },
        { property: 'og:title', content: title },
        { property: 'og:description', content: description },
        {
          property: 'og:url',
          content: getLocalizedUrl(
            import.meta.env.VITE_STUDIO_URL ?? '',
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
