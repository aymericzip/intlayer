import {
  App_Dashboard_Database,
  Website_Doc_Database_Path,
} from '@intlayer/design-system/routes';
import type { FC } from 'react';
import { useIntlayer } from 'react-intlayer';
import { PageFrame } from '~/components/ProductLanding/PageFrame';
import { ProductAction } from '~/components/ProductLanding/ProductAction';
import { ProductFinalCTA } from '~/components/ProductLanding/ProductFinalCTA';
import { ProductStrip } from '~/components/ProductLanding/ProductStrip';
import { DatabaseComparison } from './DatabaseComparison';
import { DatabaseHero } from './DatabaseHero';
import { DatabaseQuestions } from './DatabaseQuestions';
import { QueryBuilder } from './QueryBuilder';
import { RecordLanguages } from './RecordLanguages';
import { SchemaWorkbench } from './SchemaWorkbench';

/** Database page: the table first, then how the schema draws it. */
export const DatabaseLandingPage: FC = () => {
  const { hero, finalCta } = useIntlayer('database-landing');
  const { closingDescription } = useIntlayer('database-page');

  const actions = (
    <>
      <ProductAction
        isPrimary
        to={App_Dashboard_Database}
        signal="studio_open_click"
        label={hero.dashboard.value}
      >
        {hero.dashboard}
      </ProductAction>
      <ProductAction
        to={Website_Doc_Database_Path}
        signal="documentation_click"
        label={hero.documentation.value}
      >
        {hero.documentation}
      </ProductAction>
    </>
  );

  return (
    <div className="flex w-full flex-col">
      <PageFrame className="border-t-0">
        <DatabaseHero actions={actions} />
        <ProductStrip />
        <SchemaWorkbench />
        <RecordLanguages />
        <QueryBuilder />
      </PageFrame>
      {/* Over the closing hairline of the frame */}
      <div className="-mt-px border-t border-neutral">
        <DatabaseComparison />
        <DatabaseQuestions />
        <ProductFinalCTA
          title={finalCta.title}
          description={closingDescription}
          actions={actions}
        />
      </div>
    </div>
  );
};
