import { createServerFn } from '@tanstack/react-start';
import { staticFunctionMiddleware } from '@tanstack/start-static-server-functions';
import { getIntlayer, type LocalesValues } from 'intlayer';
import { parseMarkdown } from 'react-intlayer/markdown';
import {
  getPreviousNextBlogData,
  toBlogNavSection,
} from '~/components/BlogPage/blogData';
import type { Section } from '~/components/BlogPage/types';
import { getTechLinkTargets } from '~/components/DocPage/TechLink/techLinkTargets';
import { toAdjacentPage } from '~/utils/adjacentPage';
import { getArticleBenchmarkComparison } from '~/utils/getBenchmarkComparison';
import { urlRenamer } from '~/utils/markdown';

export const loadBlogPage = createServerFn()
  .validator((data: { locale: string; slugs: string[] }) => data)
  .middleware([staticFunctionMiddleware])
  .handler(async ({ data: { locale, slugs } }) => {
    const { getBlog, getBlogMetadataBySlug, getAuthor } =
      await import('@intlayer/docs');

    const blogsData = await getBlogMetadataBySlug(
      ['blog', ...slugs],
      locale,
      true
    );
    const exactMatch =
      blogsData.find(
        (blog) => blog.slugs.join('/') === ['blog', ...slugs].join('/')
      ) ?? null;

    if (!exactMatch) {
      return {
        exactMatch: null,
        redirectUrl: blogsData[0]?.relativeUrl,
        content: null,
      };
    }

    const { highlightMarkdownCodeBlocks } =
      await import('~/utils/highlightMarkdown');

    const file = await getBlog(exactMatch.docKey as any, locale);
    const blogContent = urlRenamer(file, locale);
    const blogParsed = parseMarkdown(blogContent);

    // Highlighting here rather than in the browser keeps Shiki's WASM engine
    // and grammars off the critical path of every article.
    const codeStyleSheet = await highlightMarkdownCodeBlocks(blogParsed);

    const benchmarkComparison = await getArticleBenchmarkComparison(
      blogContent,
      locale
    );

    const techLinkTargets = await getTechLinkTargets(
      blogContent,
      locale as LocalesValues
    );

    const { prevBlogData, nextBlogData } = getPreviousNextBlogData(
      exactMatch.docKey as any,
      locale
    );

    const exactMatchWithAuthor = {
      ...exactMatch,
      author: exactMatch.author ? getAuthor(exactMatch.author) : undefined,
    };

    return {
      exactMatch: exactMatchWithAuthor,
      redirectUrl: undefined,
      content: {
        blogParsed,
        codeStyleSheet,
        benchmarkComparison,
        techLinkTargets,
        // The neighbours are links: their title and URL are all the page reads
        prevBlog: toAdjacentPage(prevBlogData.title, prevBlogData.blogs),
        nextBlog: toAdjacentPage(nextBlogData.title, nextBlogData.blogs),
      },
    };
  });

export const loadBlogRaw = createServerFn()
  .validator((data: { locale: string; slugs: string[] }) => data)
  .middleware([staticFunctionMiddleware])
  .handler(async ({ data: { locale, slugs } }) => {
    const { getBlog, getBlogMetadataBySlug } = await import('@intlayer/docs');

    const blogsData = await getBlogMetadataBySlug(
      ['blog', ...slugs],
      locale,
      true
    );
    const exactMatch =
      blogsData.find(
        (blog) => blog.slugs.join('/') === ['blog', ...slugs].join('/')
      ) ?? null;

    if (!exactMatch) return null;

    const file = await getBlog(exactMatch.docKey as any, locale);
    return { file };
  });

export const loadBlogNavData = createServerFn()
  .validator((data: { locale: string }) => data)
  .middleware([staticFunctionMiddleware])
  .handler(async ({ data: { locale } }) => {
    const { getAuthor } = await import('@intlayer/docs');
    const blogData = (await getIntlayer('blog-data', locale)) as Section;

    return toBlogNavSection(blogData, (author) => getAuthor(author)?.name);
  });
