import { Container } from '@intlayer/design-system/container';
import { H1 } from '@intlayer/design-system/headers';
import { Website_Doc_Chat_Path } from '@intlayer/design-system/routes';
import { createFileRoute } from '@tanstack/react-router';
import { defaultLocale, getIntlayer } from 'intlayer';
import { useIntlayer } from 'react-intlayer';
import { ChatBot } from '~/components/ChatBot';
import { DocPageLayout } from '~/components/DocPage/DocPageLayout';
import { loadNavData } from '~/serverFunctions/docs';
import { getAbsoluteUrl, getHreflangLinks } from '~/utils/seo';
import {
  getSiteStructuredData,
  getSiteStructuredDataScripts,
} from '~/utils/structuredData';

export const Route = createFileRoute('/{-$locale}/_docs/doc/chat')({
  loader: async ({ params }) => {
    const { locale = defaultLocale } = params;
    const [siteStructuredData, metadata, navData] = await Promise.all([
      getSiteStructuredData({ data: locale }),
      getIntlayer('doc-chat-page-metadata', locale),
      // DocPageLayout renders the tree synchronously: it must be resolved
      loadNavData({ data: { locale } }),
    ]);

    return {
      locale,
      navData,
      siteStructuredData,
      metadata,
    };
  },
  staleTime: Infinity,
  head: ({ params, loaderData }) => {
    if (!loaderData) return {};

    const { locale = defaultLocale } = params;
    const path = Website_Doc_Chat_Path;
    const { siteStructuredData, metadata } = loaderData;
    const { title, description } = metadata;

    return {
      meta: [
        { title },
        { name: 'description', content: description },
        { property: 'og:url', content: getAbsoluteUrl(path, locale) },
        { property: 'og:title', content: title },
        { property: 'og:description', content: description },
      ],
      links: [
        { rel: 'canonical', href: getAbsoluteUrl(path, locale) },
        ...getHreflangLinks(path),
      ],
      scripts: [...getSiteStructuredDataScripts(siteStructuredData)],
    };
  },
  component: DocumentationChatPage,
});

function DocumentationChatPage() {
  const { locale, navData } = Route.useLoaderData();
  const { title } = useIntlayer('doc-chat-page');

  return (
    <DocPageLayout
      docData={navData}
      locale={locale}
      displayAsideNavigation={false}
    >
      <div className="flex size-full flex-1 flex-col gap-8 py-6 md:px-10">
        <H1>{title}</H1>
        <Container
          roundedSize="2xl"
          border
          padding="sm"
          // Leaves room for the navbar, the breadcrumb and the title
          className="relative mx-auto h-[calc(100dvh-22rem)] min-h-96 w-full max-w-3xl overflow-hidden"
        >
          <ChatBot />
        </Container>
      </div>
    </DocPageLayout>
  );
}
