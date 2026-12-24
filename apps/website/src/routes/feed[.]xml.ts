import {
  type DocMetadata,
  getAuthor,
  getBlogMetadataBySlug,
  getDocMetadataBySlug,
} from '@intlayer/docs';
import { createFileRoute } from '@tanstack/react-router';
import { buildRssFeed } from '~/utils/buildRssFeed';

/**
 * Entries without frontmatter (e.g. the repository readme) carry neither a
 * title nor slugs, and would otherwise be published as an empty feed item
 * pointing at the site root.
 */
const isPublishable = (post: DocMetadata): boolean =>
  Boolean(post.title) && post.slugs.length > 0;

/** Publication date used both to order the feed and as the item `pubDate`. */
const getPublishedDate = (post: DocMetadata): Date | undefined => {
  const rawDate = post.createdAt ?? post.updatedAt;

  return rawDate ? new Date(rawDate) : undefined;
};

export const Route = createFileRoute('/feed.xml')({
  server: {
    handlers: {
      GET: async () => {
        const blogs = await getBlogMetadataBySlug([]);
        const docs = await getDocMetadataBySlug([]);

        const allPosts = [...blogs, ...docs]
          .filter(isPublishable)
          .sort(
            (a, b) =>
              (getPublishedDate(b)?.getTime() ?? 0) -
              (getPublishedDate(a)?.getTime() ?? 0)
          );

        const siteUrl = import.meta.env.VITE_WEBSITE_URL ?? '';

        const feed = buildRssFeed({
          title: 'Intlayer',
          description:
            'Intlayer is a suite of tools designed to help you manage your internationalization.',
          siteUrl,
          feedUrl: new URL('/feed.xml', siteUrl).toString(),
          copyright: `${new Date().getFullYear()} Intlayer`,
          language: 'en',
          publishedDate: new Date(),
          items: allPosts.map((post) => {
            const publishedDate = getPublishedDate(post) ?? new Date();

            return {
              title: post.title,
              url: post.url,
              description: post.description,
              author: post.author
                ? (getAuthor(post.author)?.name ?? post.author)
                : undefined,
              publishedDate,
              updatedDate: post.updatedAt
                ? new Date(post.updatedAt)
                : publishedDate,
            };
          }),
        });

        return new Response(feed, {
          headers: { 'Content-Type': 'application/rss+xml; charset=utf-8' },
        });
      },
    },
  },
});
