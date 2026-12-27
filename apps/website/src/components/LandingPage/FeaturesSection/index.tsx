import {
  Code as CodeXml,
  Languages,
  LayoutDashboard,
  ListChecks,
  MousePointerClick,
} from '@intlayer/design-system/icons';
import {
  Website_Doc_SelfHosting_Path,
  Website_Playground_Path,
  Website_Studio_Path,
} from '@intlayer/design-system/routes';
import type { ComponentProps, FC, ReactNode } from 'react';
import { useIntlayer } from 'react-intlayer';
import { ProductAction } from '~/components/ProductLanding/ProductAction';
import { ProductStory } from '~/components/ProductStory/ProductStory';
import { FeaturesStage } from './FeaturesStage';
import { FeatureTag } from './FeatureTag';
import { FrameworkProvider } from './FrameworkContext';
import {
  STARTING_POINTS,
  StartingPointProvider,
  useStartingPoint,
} from './StartSection/StartingPointContext';
import { StartingPointSelector } from './StartSection/StartingPointSelector';
import { FEATURE_SECTIONS, type FeatureSection } from './studioPlayback';

const SECTION_ICONS: Record<
  FeatureSection,
  ComponentProps<typeof FeatureTag>['Icon']
> = {
  start: CodeXml,
  'visual-editor': MousePointerClick,
  translate: Languages,
  test: ListChecks,
  studio: LayoutDashboard,
};

const FeaturesStory: FC = () => {
  const { setStartingPoint } = useStartingPoint();
  const { steps, editorLink, studioLink, selfHostingLink } =
    useIntlayer('features-story');

  /** Links to go further, by step. */
  const actions: Partial<Record<string, ReactNode>> = {
    'visual-editor': (
      <ProductAction
        to={Website_Playground_Path}
        signal="playground_click"
        label={editorLink.value}
        className="w-fit"
      >
        {editorLink}
      </ProductAction>
    ),
    studio: (
      <div className="flex flex-wrap gap-3">
        <ProductAction
          to={Website_Studio_Path}
          signal="product_page_click"
          label={studioLink.value}
        >
          {studioLink}
        </ProductAction>
        <ProductAction
          to={Website_Doc_SelfHosting_Path}
          signal="documentation_click"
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
        steps={steps.map(({ key, name, title, description }, stepIndex) => ({
          key: key.value,
          name: (
            <FeatureTag Icon={SECTION_ICONS[FEATURE_SECTIONS[stepIndex]!]}>
              {name}
            </FeatureTag>
          ),
          title,
          description: key.value === 'start' ? undefined : description,
          parts:
            key.value === 'start'
              ? {
                  count: STARTING_POINTS.length,
                  onReached: (partIndex) =>
                    setStartingPoint(STARTING_POINTS[partIndex]!),
                  render: (scrollToPart) => (
                    <StartingPointSelector onSelect={scrollToPart} />
                  ),
                }
              : undefined,
          action: actions[key.value],
        }))}
      />
    </div>
  );
};

/** Features of the home page: the code, Studio, then the terminal. */
export const FeaturesSection: FC = () => (
  <FrameworkProvider>
    <StartingPointProvider>
      <FeaturesStory />
    </StartingPointProvider>
  </FrameworkProvider>
);
