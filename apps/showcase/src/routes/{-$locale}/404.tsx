import { createFileRoute } from '@tanstack/react-router';
import { getIntlayer } from 'intlayer';
import { NotFoundComponent } from '#components/NotFoundComponent';

export const Route = createFileRoute('/{-$locale}/404')({
  component: NotFoundComponent,
  head: async ({ params }) => {
    const { locale } = params;
    const content = await getIntlayer('404', locale);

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
