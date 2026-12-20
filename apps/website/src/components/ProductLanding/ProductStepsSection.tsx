import type { CodeBlockProps } from '@intlayer/design-system/ide';
import type { FC, ReactNode } from 'react';
import { CodePanel } from './CodePanel';
import { ProductSection, SectionHeading } from './layout';
import { RevealGroup, RevealItem } from './motion';

export type ProductStep = {
  key: string;
  title: ReactNode;
  description: ReactNode;
  /** File name shown above the code sample. */
  fileName: string;
  code: string;
  lang: CodeBlockProps['lang'];
};

type ProductStepsSectionProps = {
  id?: string;
  title: ReactNode;
  description?: ReactNode;
  steps: ProductStep[];
};

/**
 * Numbered setup steps of a product landing page, each one beside the code it
 * describes.
 */
export const ProductStepsSection: FC<ProductStepsSectionProps> = ({
  id,
  title,
  description,
  steps,
}) => (
  <ProductSection id={id}>
    <SectionHeading title={title} description={description} />
    <RevealGroup className="flex flex-col gap-12 lg:gap-16">
      {steps.map((step, stepIndex) => (
        <RevealItem
          key={step.key}
          className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:gap-12"
        >
          <div className="flex flex-col gap-3 lg:col-span-4">
            <span className="font-mono text-sm text-muted-foreground">
              {String(stepIndex + 1).padStart(2, '0')}
            </span>
            <h3 className="text-xl font-medium text-foreground">
              {step.title}
            </h3>
            <p className="text-sm leading-relaxed text-muted-foreground">
              {step.description}
            </p>
          </div>
          <CodePanel
            label={step.fileName}
            code={step.code}
            lang={step.lang}
            className="lg:col-span-8"
          />
        </RevealItem>
      ))}
    </RevealGroup>
  </ProductSection>
);
