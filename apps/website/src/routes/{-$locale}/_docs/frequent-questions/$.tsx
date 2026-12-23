import { buildCreativeWorkJsonLd } from '@intlayer/design-system/structured-data';
import { createFileRoute, notFound, redirect } from '@tanstack/react-router';
import { defaultLocale, getPrefix } from 'intlayer';
import { DocPageNavigation } from '~/components/DocPage/DocPageNavigation/DocPageNavigation';
import { DocumentationRender } from '~/components/DocPage/DocumentationRender';
import { TechLinkTargetsProvider } from '~/components/DocPage/TechLink/TechLinkTargetsContext';
import { getAdjacentFaqEntries } from '~/components/FaqPage/faqData';
import { FaqPageLayout } from '~/components/FaqPage/FaqPageLayout';
import type { FileRouteTypes } from '~/routeTree.gen';
import { loadFaqIndex, loadFaqPage } from '~/serverFunctions/faq';
import { getCanonicalSlugs } from '~/utils/canonicalSlugs';
import { getAbsoluteUrl, getHreflangLinks } from '~/utils/seo';
import {
  getCreativeWorkStructuredData,
  getSiteStructuredData,
  getSiteStructuredDataScripts,
} from '~/utils/structuredData';

export const Route = createFileRoute('/{-$locale}/_docs/frequent-questions/$')({
  loader: async ({ params }) => {
    const { locale = defaultLocale } = params;
    const slugsStr = (params as any)['*'] || '';
    const slugs = getCanonicalSlugs('frequent-questions', slugsStr, locale);

    const [result, frequentQuestions, siteStructuredData, creativeWorkContent] =
      await Promise.all([
        loadFaqPage({ data: { locale, slugs } }),
        loadFaqIndex({ data: { locale } }),
        getSiteStructuredData({ data: locale }),
        getCreativeWorkStructuredData({ data: locale }),
      ]);

    const { exactMatch, faqsData, content } = result;

    if (!exactMatch) {
      if (faqsData.length > 0) {
        throw redirect({
          // FAQ pages are a catch-all: the target slug is only known at runtime
          to: `/{-$locale}${faqsData[0].relativeUrl}` as FileRouteTypes['to'],
          params: {
            locale: getPrefix(locale).localePrefix,
          },
          statusCode: 301,
        });
      }
      throw notFound();
    }

    return {
      frequentQuestions,
      siteStructuredData,
      creativeWorkContent,
      blogParsed: content!.blogParsed,
      codeStyleSheet: content!.codeStyleSheet,
      techLinkTargets: content!.techLinkTargets,
      frequentQuestionData: exactMatch,
      locale,
    };
  },
  staleTime: Infinity,
  head: ({ loaderData }) => {
    if (!loaderData?.frequentQuestionData) return {};
    const {
      frequentQuestionData,
      locale,
      siteStructuredData,
      creativeWorkContent,
    } = loaderData;
    const {
      title,
      description,
      keywords,
      url,
      createdAt,
      updatedAt,
      author,
      history,
    } = frequentQuestionData;

    return {
      meta: [
        { title: `${title} | Intlayer` },
        { name: 'description', content: description },
        {
          name: 'keywords',
          content: Array.isArray(keywords)
            ? keywords.join(', ')
            : keywords || '',
        },
        { property: 'og:url', content: getAbsoluteUrl(url, locale) },
        { property: 'og:title', content: `${title} | Intlayer` },
        { property: 'og:description', content: description },
      ],
      links: [
        { rel: 'canonical', href: getAbsoluteUrl(url, locale) },
        {
          rel: 'alternate',
          type: 'text/markdown',
          href: `${getAbsoluteUrl(url, locale)}.md`,
        },
        ...getHreflangLinks(url),
      ],
      scripts: [
        ...getSiteStructuredDataScripts(siteStructuredData),
        {
          type: 'application/ld+json',
          children: JSON.stringify(
            buildCreativeWorkJsonLd({
              type: 'TechArticle',
              name: title,
              description,
              content: '',
              keywords: Array.isArray(keywords)
                ? keywords.join(', ')
                : keywords || '',
              datePublished: createdAt ? new Date(createdAt) : undefined,
              dateModified: updatedAt ? new Date(updatedAt) : undefined,
              url,
              author: author
                ? {
                    '@type': 'Person',
                    name: author.name,
                    url: author.url,
                    jobTitle: author.title,
                    image: author.image,
                    sameAs: author.socialMedias,
                    knowsAbout: author.knowsAbout,
                  }
                : undefined,
              version: history?.[0]?.version,
              audienceType: String(creativeWorkContent.audienceType),
            })
          ),
        },
      ],
    };
  },
  component: FrequentQuestionPage,
});

function FrequentQuestionPage() {
  const {
    blogParsed,
    codeStyleSheet,
    techLinkTargets,
    frequentQuestionData,
    frequentQuestions,
  } = Route.useLoaderData();
  const { prevDoc, nextDoc } = getAdjacentFaqEntries(
    frequentQuestions,
    frequentQuestionData.docKey
  );

  return (
    <FaqPageLayout
      faqRecord={frequentQuestions}
      activeSlugs={frequentQuestionData.slugs}
      activeTitle={frequentQuestionData.title}
      locale={Route.useLoaderData().locale}
    >
      <TechLinkTargetsProvider value={techLinkTargets}>
        <DocumentationRender
          header={frequentQuestionData}
          codeStyleSheet={codeStyleSheet}
        >
          {blogParsed}
        </DocumentationRender>
      </TechLinkTargetsProvider>
      <DocPageNavigation prevDoc={prevDoc} nextDoc={nextDoc} />
    </FaqPageLayout>
  );
}
