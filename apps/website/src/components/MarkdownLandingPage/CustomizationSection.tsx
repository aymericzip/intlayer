import type { FC } from 'react';
import { type IntlayerNode, useIntlayer } from 'react-intlayer';
import {
  FrameworkProvider,
  useFramework,
} from '~/components/LandingPage/FeaturesSection/FrameworkContext';
import { FrameworkSelector } from '~/components/LandingPage/FeaturesSection/FrameworkSelector';
import { CodePanel } from '~/components/ProductLanding/CodePanel';
import {
  ProductSection,
  SectionHeading,
} from '~/components/ProductLanding/layout';
import {
  Reveal,
  RevealGroup,
  RevealItem,
} from '~/components/ProductLanding/motion';
import {
  CUSTOMIZATION_EXAMPLES,
  type CustomizationFile,
} from './customizationExamples';

type ScopeProps = {
  title: IntlayerNode;
  file: CustomizationFile;
};

const Scope: FC<ScopeProps> = ({ title, file }) => (
  <RevealItem className="flex h-full flex-col gap-4">
    <h3 className="text-lg font-medium text-foreground">{title}</h3>
    <CodePanel
      label={file.fileName}
      code={file.code}
      lang={file.lang}
      className="flex-1"
    />
  </RevealItem>
);

/** Global and per-node examples of the framework picked in the selector. */
const CustomizationExamples: FC = () => {
  const { global, local } = useIntlayer('customization-section-markdown');
  const { framework } = useFramework();
  const example = CUSTOMIZATION_EXAMPLES[framework];

  return (
    <>
      <Reveal className="mb-6 flex justify-center">
        <FrameworkSelector />
      </Reveal>

      <RevealGroup className="grid grid-cols-1 gap-10 md:grid-cols-2 md:gap-8">
        <Scope title={global.title} file={example.global} />
        <Scope title={local.title} file={example.local} />
      </RevealGroup>
    </>
  );
};

export const CustomizationSection: FC = () => {
  const { title, description, footnote } = useIntlayer(
    'customization-section-markdown'
  );

  return (
    <ProductSection>
      <SectionHeading title={title} description={description} />

      <FrameworkProvider>
        <CustomizationExamples />
      </FrameworkProvider>

      <Reveal>
        <p className="mt-6 font-mono text-xs text-muted-foreground">
          {footnote}
        </p>
      </Reveal>
    </ProductSection>
  );
};
