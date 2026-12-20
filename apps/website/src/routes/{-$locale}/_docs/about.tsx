import {
  External_Github,
  Website_About_Path,
  Website_Home,
} from '@intlayer/design-system/routes';
import { createFileRoute } from '@tanstack/react-router';
import { defaultLocale } from 'intlayer';
import { DocumentationRender } from '~/components/DocPage/DocumentationRender';
import { loadLegalContent } from '~/serverFunctions/legal';
import { getAbsoluteUrl, getHreflangLinks } from '~/utils/seo';
import {
  getSiteStructuredData,
  getSiteStructuredDataScripts,
} from '~/utils/structuredData';

export const Route = createFileRoute('/{-$locale}/_docs/about')({
  loader: async ({ params: { locale = defaultLocale } }) => {
    const [legalContent, siteStructuredData] = await Promise.all([
      loadLegalContent({ data: { locale, docKey: './legal/en/about.md' } }),
      getSiteStructuredData({ data: locale }),
    ]);
    const { title, description, keywords, fileParsed, createdAt, updatedAt } =
      legalContent;

    return {
      title,
      description,
      keywords,
      fileParsed,
      createdAt,
      updatedAt,
      siteStructuredData,
    };
  },
  staleTime: Infinity,
  head: ({ loaderData, params: { locale = defaultLocale } }) => {
    if (!loaderData) return {};
    const {
      title,
      description,
      keywords,
      createdAt,
      updatedAt,
      siteStructuredData,
    } = loaderData;
    const url = getAbsoluteUrl(Website_About_Path, locale);

    return {
      meta: [
        { title },
        { name: 'description', content: description },
        { name: 'keywords', content: keywords.join(', ') },
        { property: 'og:url', content: url },
        { property: 'og:title', content: title },
        { property: 'og:description', content: description },
        { name: 'twitter:title', content: title },
        { name: 'twitter:description', content: description },
      ],
      links: [
        { rel: 'canonical', href: url },
        { rel: 'alternate', type: 'text/markdown', href: `${url}.md` },
        ...getHreflangLinks(Website_About_Path),
      ],
      scripts: [
        ...getSiteStructuredDataScripts(siteStructuredData),
        {
          type: 'application/ld+json',
          children: JSON.stringify({
            '@context': 'https://schema.org',
            '@type': 'AboutPage',
            name: title,
            description,
            url,
            inLanguage: locale,
            datePublished: createdAt,
            dateModified: updatedAt,
            about: {
              '@type': 'Organization',
              name: 'Intlayer',
              url: Website_Home,
              foundingDate: '2024',
              sameAs: [External_Github],
              founder: {
                '@type': 'Person',
                name: 'Aymeric',
                jobTitle: 'Founder',
                nationality: 'French',
                sameAs: ['https://github.com/aymericzip'],
              },
            },
          }),
        },
      ],
    };
  },
  component: () => {
    const { fileParsed } = Route.useLoaderData();

    return (
      <article className="m-auto max-w-2xl">
        <DocumentationRender>{fileParsed}</DocumentationRender>
      </article>
    );
  },
});
