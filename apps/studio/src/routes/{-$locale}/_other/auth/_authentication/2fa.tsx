import { createFileRoute } from '@tanstack/react-router';
import { getIntlayer } from 'intlayer';
import { TotpForm } from '#components/Auth/TotpForm';

export const Route = createFileRoute(
  '/{-$locale}/_other/auth/_authentication/2fa'
)({
  component: TotpForm,
  loader: async ({ params }) => {
    const { locale } = params;

    return { content: await getIntlayer('2fa-page', locale) };
  },
  staleTime: Infinity,
  head: ({ loaderData }) => {
    if (!loaderData) return {};

    const { content } = loaderData;

    return {
      meta: [
        { title: content.metadata.title },
        {
          name: 'description',
          content: content.metadata.description,
        },
        { name: 'robots', content: 'noindex, nofollow' },
      ],
    };
  },
});
