import {
  Website_Doc_SelfHosting_Path,
  Website_Playground_Path,
  Website_Studio_Path,
} from '@intlayer/design-system/routes';
import type { FC, ReactNode } from 'react';
import { useIntlayer } from 'react-intlayer';
import { ProductAction } from '~/components/ProductLanding/ProductAction';
import { ProductStory } from '~/components/ProductStory/ProductStory';
import { FeaturesStage } from './FeaturesStage';

/** Features of the home page: the code, Studio, then the terminal. */
export const FeaturesSection: FC = () => {
  const { steps, editorLink, studioLink, selfHostingLink } =
    useIntlayer('features-story');

  /** Links to go further, by step. */
  const actions: Partial<Record<string, ReactNode>> = {
    'visual-editor': (
      <ProductAction
        to={Website_Playground_Path}
        label={editorLink.value}
        className="w-fit"
      >
        {editorLink}
      </ProductAction>
    ),
    studio: (
      <div className="flex flex-wrap gap-3">
        <ProductAction to={Website_Studio_Path} label={studioLink.value}>
          {studioLink}
        </ProductAction>
        <ProductAction
          to={Website_Doc_SelfHosting_Path}
          label={selfHostingLink.value}
        >
          {selfHostingLink}
        </ProductAction>
      </div>
    ),
  };

  return (
    <div className="border-b border-neutral">
      <ProductStory
        renderStage={(position, isPinned) => (
          <FeaturesStage position={position} isPinned={isPinned} />
        )}
        steps={steps.map(({ key, name, title, description }) => ({
          key: key.value,
          name,
          title,
          description,
          action: actions[key.value],
        }))}
      />
    </div>
  );
};
