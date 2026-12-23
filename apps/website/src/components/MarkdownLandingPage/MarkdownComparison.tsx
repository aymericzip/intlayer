import { Website_Doc_Markdown_Path } from '@intlayer/design-system/routes';
import type { FC } from 'react';
import { useIntlayer } from 'react-intlayer';
import { ProductComparison } from '~/components/ProductStory/pages/ProductComparison';

/** Section of the Markdown documentation explaining each row. */
const DOCUMENTATION_PATHS: Record<string, string> = {
  languages: `${Website_Doc_Markdown_Path}#declaring-markdown-content`,
  frameworks: `${Website_Doc_Markdown_Path}#rendering-markdown`,
  components: `${Website_Doc_Markdown_Path}#global-configuration-with-markdownprovider`,
  tables: `${Website_Doc_Markdown_Path}#rendering-markdown`,
  frontMatter: `${Website_Doc_Markdown_Path}#declaring-markdown-content`,
  server: `${Website_Doc_Markdown_Path}#server-side-rendering-ssr-and-hydration`,
  size: `${Website_Doc_Markdown_Path}#suspense`,
  expressions: `${Website_Doc_Markdown_Path}#options-reference`,
};

/** Intlayer beside react-markdown and MDX. */
export const MarkdownComparison: FC = () => {
  const content = useIntlayer('markdown-landing-comparison');

  return (
    <ProductComparison
      identifier="markdown-comparison"
      content={content}
      documentationPaths={DOCUMENTATION_PATHS}
      limitationKey="expressions"
    />
  );
};
