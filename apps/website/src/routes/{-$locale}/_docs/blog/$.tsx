import {
  Website_Blog_Root,
  Website_Home,
} from '@intlayer/design-system/routes';
import {
  buildAuthorJsonLd,
  buildBreadcrumbsJsonLd,
  buildCreativeWorkJsonLd,
} from '@intlayer/design-system/structured-data';
import { createFileRoute, notFound, redirect } from '@tanstack/react-router';
import { defaultLocale, getLocalizedUrl } from 'intlayer';
import { BlogPageLayout } from '~/components/BlogPage/BlogPageLayout';
import { DocPageNavigation } from '~/components/DocPage/DocPageNavigation/DocPageNavigation';
import { DocumentationRender } from '~/components/DocPage/DocumentationRender';
import { TechLinkTargetsProvider } from '~/components/DocPage/TechLink/TechLinkTargetsContext';
import { loadBlogNavData, loadBlogPage } from '~/serverFunctions/blog';
import { getCanonicalSlugs } from '~/utils/canonicalSlugs';
import {
  getAbsoluteUrl,
  getHreflangLinks,
  getOgImageUrl,
  toAbsoluteUrl,
} from '~/utils/seo';
import {
  getCreativeWorkStructuredData,
  getSiteStructuredData,
  getSiteStructuredDataScripts,
} from '~/utils/structuredData';

export const Route = createFileRoute('/{-$locale}/_docs/blog/$')({
  loader: async ({ params }) => {
    const { locale = defaultLocale } = params;
    const slugsStr = (params as any)['*'] || '';
    const slugs = getCanonicalSlugs('blog', slugsStr, locale);

    const [result, navData, siteStructuredData, creativeWorkContent] =
      await Promise.all([
        loadBlogPage({ data: { locale, slugs } }),
        loadBlogNavData({ data: { locale } }),
        getSiteStructuredData({ data: locale }),
        getCreativeWorkStructuredData({ data: locale }),
      ]);

    const { exactMatch, redirectUrl, content } = result;

    if (!exactMatch) {
      // Same post under another casing or segment order: send search engines
      // to the canonical URL. Anything else is a real 404, not a soft one.
      if (redirectUrl) {
        throw redirect({
          to: getLocalizedUrl(redirectUrl, locale) as any,
          statusCode: 301,
        });
      }
      throw notFound();
    }

    const {
      blogParsed,
      codeStyleSheet,
      benchmarkComparison,
      techLinkTargets,
      prevBlog: previousPage,
      nextBlog: nextPage,
    } = content!;

    const nextBlog = nextPage && {
      title: nextPage.title,
      url: getLocalizedUrl(nextPage.relativeUrl, locale),
    };
    const prevBlog = previousPage && {
      title: previousPage.title,
      url: getLocalizedUrl(previousPage.relativeUrl, locale),
    };

    return {
      siteStructuredData,
      creativeWorkContent,
      locale,
      slugs,
      blogData: exactMatch,
      blogParsed,
      codeStyleSheet,
      benchmarkComparison,
      techLinkTargets,
      nextBlog,
      prevBlog,
      navData,
    };
  },
  staleTime: Infinity,
  head: ({ loaderData }) => {
    if (
      !loaderData ||
      typeof loaderData !== 'object' ||
      !('blogData' in loaderData)
    )
      return {};
    const { blogData, locale, siteStructuredData, creativeWorkContent } =
      loaderData as any;
    const absoluteUrl = blogData.url;
    const pageTitle = `${blogData.title} | Intlayer`;
    const ogImage = getOgImageUrl({ title: pageTitle, locale });
    const keywords = blogData.keywords;

    return {
      meta: [
        { title: pageTitle },
        { name: 'description', content: blogData.description },
        {
          name: 'keywords',
          content: Array.isArray(keywords)
            ? keywords.join(', ')
            : keywords || '',
        },
        { property: 'og:type', content: 'article' },
        { property: 'og:url', content: getAbsoluteUrl(absoluteUrl, locale) },
        { property: 'og:title', content: pageTitle },
        { property: 'og:description', content: blogData.description },
        { property: 'og:logo', content: toAbsoluteUrl('/logo.png') },
        { property: 'og:image', content: ogImage },
        { property: 'og:image:secure_url', content: ogImage },
        { property: 'og:image:type', content: 'image/png' },
        { property: 'og:image:width', content: '1200' },
        { property: 'og:image:height', content: '630' },
        { property: 'og:image:alt', content: pageTitle },
        { name: 'twitter:card', content: 'summary_large_image' },
        { name: 'twitter:title', content: pageTitle },
        { name: 'twitter:description', content: blogData.description },
        { name: 'twitter:image', content: ogImage },
      ],
      links: [
        { rel: 'canonical', href: getAbsoluteUrl(absoluteUrl, locale) },
        {
          rel: 'alternate',
          type: 'text/markdown',
          href: `${getAbsoluteUrl(absoluteUrl)}.md`,
        },
        ...getHreflangLinks(absoluteUrl),
      ],
      scripts: [
        ...getSiteStructuredDataScripts(siteStructuredData),
        {
          type: 'application/ld+json',
          children: JSON.stringify(
            buildBreadcrumbsJsonLd({
              breadcrumbs: [
                { name: 'Home', url: Website_Home },
                { name: 'Blog', url: Website_Blog_Root },
                { name: blogData.title, url: blogData.url },
              ],
            })
          ),
        },
        {
          type: 'application/ld+json',
          children: JSON.stringify(
            buildCreativeWorkJsonLd({
              type: 'BlogPosting',
              name: blogData.title,
              description: blogData.description,
              content: '',
              keywords: Array.isArray(keywords)
                ? keywords.join(', ')
                : keywords || '',
              datePublished: blogData.createdAt
                ? new Date(blogData.createdAt)
                : undefined,
              dateModified: blogData.updatedAt
                ? new Date(blogData.updatedAt)
                : undefined,
              url: blogData.url,
              author: buildAuthorJsonLd(blogData.author),
              version: blogData.history?.[0]?.version,
              audienceType: String(creativeWorkContent.audienceType),
            })
          ),
        },
      ],
    };
  },
  component: BlogPage,
});

function BlogPage() {
  const loaderData = Route.useLoaderData();

  if (
    !loaderData ||
    typeof loaderData !== 'object' ||
    !('blogData' in loaderData)
  ) {
    return null;
  }

  const {
    locale,
    slugs,
    blogData,
    blogParsed,
    codeStyleSheet,
    benchmarkComparison,
    techLinkTargets,
    nextBlog,
    prevBlog,
    navData,
  } = loaderData;

  return (
    <BlogPageLayout
      blogData={navData}
      activeSlugs={slugs}
      locale={locale ?? defaultLocale}
      currentBlogDocKey={blogData.docKey}
    >
      <TechLinkTargetsProvider value={techLinkTargets}>
        <DocumentationRender
          header={blogData}
          codeStyleSheet={codeStyleSheet}
          benchmarkComparison={benchmarkComparison}
        >
          {blogParsed}
        </DocumentationRender>
      </TechLinkTargetsProvider>
      <DocPageNavigation nextDoc={nextBlog} prevDoc={prevBlog} />
    </BlogPageLayout>
  );
}
