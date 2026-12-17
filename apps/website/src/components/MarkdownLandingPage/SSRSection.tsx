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
import type { CustomizationFile } from './customizationExamples';
import { SSR_EXAMPLES } from './ssrExamples';

type StepProps = {
  title: IntlayerNode;
  description: IntlayerNode;
  file: CustomizationFile;
};

const Step: FC<StepProps> = ({ title, description, file }) => (
  <RevealItem className="flex h-full flex-col gap-4">
    <div className="flex flex-col gap-2">
      <h3 className="text-lg font-medium text-foreground">{title}</h3>
      <p className="text-sm leading-relaxed text-muted-foreground">
        {description}
      </p>
    </div>
    <CodePanel
      label={file.fileName}
      code={file.code}
      lang={file.lang}
      className="flex-1"
    />
  </RevealItem>
);

/** Server and client halves of the framework picked in the selector. */
const SSRExamples: FC = () => {
  const { server, client } = useIntlayer('ssr-section-markdown');
  const { framework } = useFramework();
  const example = SSR_EXAMPLES[framework];

  return (
    <>
      <Reveal className="mb-6 flex justify-center">
        <FrameworkSelector />
      </Reveal>

      <RevealGroup className="grid grid-cols-1 gap-10 md:grid-cols-2 md:gap-8">
        <Step
          title={server.title}
          description={server.description}
          file={example.server}
        />
        <Step
          title={client.title}
          description={client.description}
          file={example.client}
        />
      </RevealGroup>
    </>
  );
};

export const SSRSection: FC = () => {
  const { title, description } = useIntlayer('ssr-section-markdown');

  return (
    <ProductSection>
      <SectionHeading title={title} description={description} />

      <FrameworkProvider>
        <SSRExamples />
      </FrameworkProvider>
    </ProductSection>
  );
};
