import { Website_Doc_CLI_Fill_Path } from '@intlayer/design-system/routes';
import type { FC } from 'react';
import { useIntlayer } from 'react-intlayer';
import { CodePanel } from '~/components/ProductLanding/CodePanel';
import { PageFrame } from '~/components/ProductLanding/PageFrame';
import { ProductAction } from '~/components/ProductLanding/ProductAction';
import { ProductFinalCTA } from '~/components/ProductLanding/ProductFinalCTA';
import { ProductStrip } from '~/components/ProductLanding/ProductStrip';
import { FAQSection } from './FAQSection';
import { HeroSection } from './HeroSection';
import { ProvidersSection } from './ProvidersSection';
import { RunSection } from './RunSection';
import { SheetStack } from './sheets/SheetStack';
import { TranslateComparison } from './TranslateComparison';

/** Commands from the setup of a provider to the check of the result. */
const QUICK_START = [
  'npx intlayer init ai',
  'npx intlayer fill',
  'npx intlayer test',
].join('\n');

/** Translate page: words, a terminal, then sheets stacked by the scroll. */
export const AiTranslationLandingCore: FC = () => {
  const { hero, closing } = useIntlayer('translate-story');

  return (
    <div className="flex w-full flex-col">
      <HeroSection />
      <PageFrame>
        <ProductStrip />
        <RunSection />
        <SheetStack />
        <ProvidersSection />
      </PageFrame>
      <div className="border-t border-neutral">
        <TranslateComparison />
        <FAQSection />
        <ProductFinalCTA
          title={closing.title}
          description={closing.description}
          actions={
            <>
              <ProductAction
                to="#run"
                signal="try_it_click"
                label={hero.tryIt.value}
              >
                {hero.tryIt}
              </ProductAction>
              <ProductAction
                isPrimary
                to={Website_Doc_CLI_Fill_Path}
                signal="documentation_click"
                label={hero.documentation.value}
              >
                {hero.documentation}
              </ProductAction>
            </>
          }
          aside={
            <CodePanel
              label={closing.setupLabel}
              code={QUICK_START}
              lang="bash"
            />
          }
        />
      </div>
    </div>
  );
};
