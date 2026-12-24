import { useDevice } from '@intlayer/design-system/hooks';
import { type FC, type ReactNode, useRef } from 'react';
import { InlineCommands } from '~/components/ProductLanding/InlineCommands';
import { ScrollProgress } from '~/components/ProductLanding/ScrollProgress';
import { type MotionValue, useReducedMotion, useScroll } from '~/motion';
import { InlineStage } from './InlineStage';
import { ScrolledStep } from './ScrolledStep';
import { useStoryPosition } from './useStoryPosition';

export type ProductStoryStep = {
  key: string;
  /** Short name, shown above the title. */
  name?: ReactNode;
  title: ReactNode;
  description?: ReactNode;
  /** Parts opened one by one by the scroll, under the title. */
  parts?: {
    count: number;
    onReached: (partIndex: number) => void;
    render: (scrollToPart: (partIndex: number) => void) => ReactNode;
  };
  /** Link to go further. */
  action?: ReactNode;
};

/** Widest screen that shows each visual under its text, in pixels. */
const STACKED_MAX_WIDTH = 1023;

type ProductStoryProps = {
  steps: readonly ProductStoryStep[];
  /**
   * Visual driven by the position of the story.
   *
   * @param isPinned - Whether one visual, pinned beside the texts, goes through
   * every step. Otherwise each step has its own.
   */
  renderStage: (position: MotionValue<number>, isPinned: boolean) => ReactNode;
};

/**
 * Text scrolling normally beside a pinned visual. The scroll is only
 * read: no step holds the page back. Small screens have no room for a pinned
 * visual: each text is followed by its own.
 */
export const ProductStory: FC<ProductStoryProps> = ({ steps, renderStage }) => {
  const storyRef = useRef<HTMLDivElement>(null);
  const isMotionReduced = useReducedMotion();
  const { isMobileScreen: isStacked } = useDevice(STACKED_MAX_WIDTH);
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
      <div className="hidden lg:order-last lg:col-span-7 lg:block">
        <div className="sticky top-14 flex h-[calc(100svh-3.5rem)] items-center">
          {!isStacked && renderStage(position, true)}
        </div>
      </div>

      <div className="relative lg:col-span-5 lg:ps-10">
        <div className="absolute inset-y-[22vh] inset-s-0 hidden lg:block">
          <ScrollProgress
            isVertical
            progress={scrollYProgress}
            className="sticky top-[24vh] h-[18vh]"
          />
        </div>
        {steps.map(
          ({ key, name, title, description, parts, action }, stepIndex) => {
            const heading = (
              <>
                {name && (
                  <p className="text-sm text-muted-foreground lg:text-base">
                    {name}
                  </p>
                )}
                <h2 className="text-[1.75rem] leading-tight font-medium text-balance [word-break:auto-phrase] text-foreground md:text-3xl lg:text-4xl lg:leading-[1.1]">
                  {title}
                </h2>
                {description && (
                  <p className="max-w-md text-base leading-relaxed text-muted-foreground md:text-lg">
                    <InlineCommands>{description}</InlineCommands>
                  </p>
                )}
              </>
            );
            const visual = (
              <>
                {/* Kept empty until the width is known: the space is reserved */}
                <div className="mt-4 aspect-5/4 w-full md:aspect-1440/860 lg:hidden">
                  {isStacked && (
                    <InlineStage
                      stepIndex={stepIndex}
                      renderStage={(stepPosition) =>
                        renderStage(stepPosition, false)
                      }
                    />
                  )}
                </div>
                {action && <div className="max-lg:mt-2">{action}</div>}
              </>
            );

            if (parts) {
              return (
                <ScrolledStep
                  key={key}
                  partCount={parts.count}
                  isStacked={isStacked}
                  onPartReached={parts.onReached}
                >
                  {(scrollToPart) => (
                    <>
                      {heading}
                      {parts.render(scrollToPart)}
                      {visual}
                    </>
                  )}
                </ScrolledStep>
              );
            }

            return (
              <section
                key={key}
                data-story-step
                className="flex flex-col justify-center gap-3 py-10 md:gap-4 md:py-16 lg:min-h-[90svh] lg:py-10"
              >
                {heading}
                {visual}
              </section>
            );
          }
        )}
      </div>
    </div>
  );
};
