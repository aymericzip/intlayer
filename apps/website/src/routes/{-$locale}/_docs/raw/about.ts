import { createFileRoute } from '@tanstack/react-router';
import { defaultLocale } from 'intlayer';

export const Route = createFileRoute('/{-$locale}/_docs/raw/about')({
  server: {
    handlers: {
      GET: async ({ params: { locale = defaultLocale } }) => {
        const { getLegal } = await import('@intlayer/docs');
        return new Response(await getLegal('./legal/en/about.md', locale), {
          headers: {
            'Content-Type': 'text/markdown; charset=utf-8',
            'Content-Language': locale,
            'Cache-Control': 'public, max-age=300, s-maxage=300',
            'X-Content-Type-Options': 'nosniff',
          },
        });
      },
    },
  },
});
