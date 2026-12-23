import { type MotionValue, useReducedMotion, useScroll } from 'framer-motion';
import { type FC, type ReactNode, useRef } from 'react';
import { InlineCommands } from '~/components/ProductLanding/InlineCommands';
import { ScrollProgress } from '~/components/ProductLanding/ScrollProgress';
import { useStoryPosition } from './useStoryPosition';

export type ProductStoryStep = {
  key: string;
  /** Short name, shown above the title. */
  name?: ReactNode;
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

  const { scrollYProgress } = useScroll({
    target: storyRef,
    offset: ['start center', 'end center'],
  });

  return (
    <div
      ref={storyRef}
      className="w-full px-4 sm:px-6 md:px-12 lg:grid lg:grid-cols-12 lg:gap-12"
    >
      {/* Phones: pinned above the text. Wide screens: beside it. */}
      <div className="sticky top-14 z-20 -mx-4 bg-background px-4 pt-4 pb-5 sm:-mx-6 sm:px-6 lg:static lg:order-last lg:col-span-7 lg:mx-0 lg:bg-transparent lg:p-0">
        <div className="lg:sticky lg:top-14 lg:flex lg:h-[calc(100svh-3.5rem)] lg:items-center">
          {renderStage(position)}
        </div>
        <ScrollProgress
          progress={scrollYProgress}
          className="absolute inset-x-0 bottom-0 lg:hidden"
        />
      </div>

      <div className="relative lg:col-span-5 lg:ps-10">
        <div className="absolute inset-y-[22vh] inset-s-0 hidden lg:block">
          <ScrollProgress
            isVertical
            progress={scrollYProgress}
            className="sticky top-[24vh] h-[18vh]"
          />
        </div>
        {steps.map(({ key, name, title, description, action }) => (
          <section
            key={key}
            data-story-step
            className="flex min-h-[60svh] flex-col justify-center gap-4 py-10 lg:min-h-[90svh]"
          >
            {name && <p className="text-base text-muted-foreground">{name}</p>}
            <h2 className="text-3xl leading-tight font-medium text-balance [word-break:auto-phrase] text-foreground lg:text-4xl lg:leading-[1.1]">
              {title}
            </h2>
            <p className="max-w-md text-lg leading-relaxed text-muted-foreground">
              <InlineCommands>{description}</InlineCommands>
            </p>
            {action}
          </section>
        ))}
      </div>
    </div>
  );
};
