import { type MotionValue, useReducedMotion } from 'framer-motion';
import { type FC, type ReactNode, useRef } from 'react';
import { useStoryPosition } from './useStoryPosition';

export type ProductStoryStep = {
  key: string;
  title: ReactNode;
  description: ReactNode;
  /** Link to go further. */
  action?: ReactNode;
};

type ProductStoryProps = {
  steps: readonly ProductStoryStep[];
  /** Visual pinned beside the steps, driven by the position of the story. */
  renderStage: (position: MotionValue<number>) => ReactNode;
};

/**
 * Text scrolling normally beside a pinned visual. The scroll is only
 * read: no step holds the page back.
 */
export const ProductStory: FC<ProductStoryProps> = ({ steps, renderStage }) => {
  const storyRef = useRef<HTMLDivElement>(null);
  const isMotionReduced = useReducedMotion() ?? false;
  const position = useStoryPosition(storyRef, isMotionReduced);

  return (
    <div
      ref={storyRef}
      className="mx-auto w-full max-w-[1600px] px-4 sm:px-6 md:px-12 lg:grid lg:grid-cols-12 lg:gap-12"
    >
      {/* Phones: pinned above the text. Wide screens: beside it. */}
      <div className="sticky top-14 z-20 -mx-4 bg-background px-4 pt-4 pb-5 sm:-mx-6 sm:px-6 lg:static lg:order-last lg:col-span-8 lg:mx-0 lg:bg-transparent lg:p-0">
        <div className="lg:sticky lg:top-14 lg:flex lg:h-[calc(100svh-3.5rem)] lg:items-center">
          {renderStage(position)}
        </div>
      </div>

      <div className="lg:col-span-4">
        {steps.map(({ key, title, description, action }) => (
          <section
            key={key}
            data-story-step
            className="flex min-h-[60svh] flex-col justify-center gap-4 py-10 lg:min-h-[90svh]"
          >
            <h2 className="text-3xl leading-tight font-medium text-balance [word-break:auto-phrase] text-foreground lg:text-4xl lg:leading-[1.1]">
              {title}
            </h2>
            <p className="max-w-md text-lg leading-relaxed text-muted-foreground">
              {description}
            </p>
            {action}
          </section>
        ))}
      </div>
    </div>
  );
};
