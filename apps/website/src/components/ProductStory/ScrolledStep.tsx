import { type CSSProperties, type FC, type ReactNode, useRef } from 'react';
import { useMotionValueEvent, useScroll } from '~/motion';
import { getPartIndex, getPartProgress } from './storyPosition';

/** Share of the screen scrolled through each part. */
const PART_HEIGHT = 90;

/** Shorter: the last part stays in view while the step leaves the screen. */
const LAST_PART_HEIGHT = 60;

/** The next step takes over once the end of this one is halfway up the screen. */
const END_HEIGHT = 50;

type ScrolledStepProps = {
  partCount: number;
  /** Small screens do not pin the step: its parts only open on click. */
  isStacked: boolean | undefined;
  /** Called when the scroll reaches another part. */
  onPartReached: (partIndex: number) => void;
  /**
   * @param scrollToPart - Moves the page to a part, so that the scroll goes on
   * from there.
   */
  children: (scrollToPart: (partIndex: number) => void) => ReactNode;
};

/**
 * Step of a story made of several parts. It stays pinned while the native
 * scroll goes through them.
 */
export const ScrolledStep: FC<ScrolledStepProps> = ({
  partCount,
  isStacked,
  onPartReached,
  children,
}) => {
  const stepRef = useRef<HTMLElement>(null);
  const partIndexRef = useRef(0);
  const partHeights = Array.from({ length: partCount }, (_, partIndex) =>
    partIndex === partCount - 1 ? LAST_PART_HEIGHT : PART_HEIGHT
  );
  const { scrollYProgress } = useScroll({
    target: stepRef,
    offset: ['start start', 'end center'],
  });

  useMotionValueEvent(scrollYProgress, 'change', (progress) => {
    const partIndex = getPartIndex(progress, partHeights);

    if (isStacked || partIndex === partIndexRef.current) return;

    partIndexRef.current = partIndex;
    onPartReached(partIndex);
  });

  const scrollToPart = (partIndex: number) => {
    const step = stepRef.current;
    if (!step || isStacked) return;

    const { top, bottom, height } = step.getBoundingClientRect();
    const isPinned = top <= 0 && bottom >= window.innerHeight;

    partIndexRef.current = partIndex;
    window.scrollTo({
      top:
        window.scrollY +
        top +
        (height - window.innerHeight / 2) *
          getPartProgress(partIndex, partHeights),
      // Nothing moves on screen while the step is pinned
      behavior: isPinned ? 'instant' : 'smooth',
    });
  };

  return (
    <section
      ref={stepRef}
      style={
        {
          '--step-height': `${PART_HEIGHT * (partCount - 1) + LAST_PART_HEIGHT + END_HEIGHT}svh`,
        } as CSSProperties
      }
      className="relative lg:min-h-(--step-height)"
    >
      {/* The story leaves the step from its last part */}
      <div
        data-story-step
        aria-hidden
        className="pointer-events-none absolute inset-x-0 bottom-0 h-full lg:h-[90svh]"
      />
      {/* From the top: the title stays still while the parts open */}
      <div className="relative flex flex-col gap-3 py-10 md:gap-4 md:py-16 lg:sticky lg:top-14 lg:pt-[16svh] lg:pb-10">
        {children(scrollToPart)}
      </div>
    </section>
  );
};
