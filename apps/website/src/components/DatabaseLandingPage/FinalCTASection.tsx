import {
  App_Dashboard_Database,
  Website_Doc_Database_Path,
} from '@intlayer/design-system/routes';
import type { FC } from 'react';
import { useIntlayer } from 'react-intlayer';
import { ProductAction } from '~/components/ProductLanding/ProductAction';
import { ProductFinalCTA } from '~/components/ProductLanding/ProductFinalCTA';

export const FinalCTASection: FC = () => {
  const { hero, finalCta } = useIntlayer('database-landing');

  return (
    <ProductFinalCTA
      title={finalCta.title}
      description={finalCta.description}
      actions={
        <>
          <ProductAction
            isPrimary
            to={Website_Doc_Database_Path}
            label={hero.documentation.value}
          >
            {hero.documentation}
          </ProductAction>
          <ProductAction
            to={App_Dashboard_Database}
            label={hero.dashboard.value}
          >
            {hero.dashboard}
          </ProductAction>
        </>
      }
    />
  );
};
