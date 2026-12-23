import {
  Website_Doc_Database_Path,
  Website_Doc_IntlayerStudio_Path,
} from '@intlayer/design-system/routes';
import type { FC } from 'react';
import { useIntlayer } from 'react-intlayer';
import { ProductComparison } from '~/components/ProductStory/pages/ProductComparison';

/** Page explaining each row. */
const DOCUMENTATION_PATHS: Record<string, string> = {
  languages: `${Website_Doc_Database_Path}#multilingual-fields-and-auto-fill`,
  translation: `${Website_Doc_Database_Path}#multilingual-fields-and-auto-fill`,
  outdated: `${Website_Doc_Database_Path}#multilingual-fields-and-auto-fill`,
  types: `${Website_Doc_Database_Path}#reading-records`,
  editing: Website_Doc_IntlayerStudio_Path,
  users: `${Website_Doc_Database_Path}#user-owned-records`,
  variants: `${Website_Doc_Database_Path}#record-variants`,
  engine: `${Website_Doc_Database_Path}#faq`,
};

/** Intlayer Database beside translations modeled in an ORM. */
export const DatabaseComparison: FC = () => {
  const content = useIntlayer('database-comparison');

  return (
    <ProductComparison
      identifier="database-comparison"
      content={content}
      documentationPaths={DOCUMENTATION_PATHS}
      limitationKey="engine"
    />
  );
};
