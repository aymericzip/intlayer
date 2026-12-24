import {
  createContext,
  type FC,
  type PropsWithChildren,
  useContext,
  useRef,
} from 'react';
import { type BezierPoints, m, type TargetStyle, useInView } from '~/motion';

/** The one easing curve used across the product landing pages. */
export const EASE_OUT: BezierPoints = [0.22, 1, 0.36, 1];

/** Short fade and 8px rise, used for every in-view entrance. */
const HIDDEN: TargetStyle = { opacity: 0, y: 8 };
const VISIBLE: TargetStyle = { opacity: 1, y: 0 };
const REVEAL_TRANSITION = { duration: 0.4, ease: EASE_OUT } as const;
const REVEAL_VIEWPORT = { once: true, margin: '-64px' } as const;

/** Seconds between the entrances of two items of a group. */
const STAGGER = 0.05;

const RevealGroupContext = createContext(false);

type RevealProps = PropsWithChildren<{ className?: string }>;

/** Fades its content in once, when it scrolls into view. */
export const Reveal: FC<RevealProps> = ({ children, className }) => (
  <m.div
    className={className}
    initial={HIDDEN}
    whileInView={VISIBLE}
    viewport={REVEAL_VIEWPORT}
    transition={REVEAL_TRANSITION}
  >
    {children}
  </m.div>
);

/** Staggers the entrance of its `RevealItem` children. */
export const RevealGroup: FC<RevealProps> = ({ children, className }) => {
  const groupRef = useRef<HTMLDivElement>(null);
  const isInView = useInView(groupRef, REVEAL_VIEWPORT);

  return (
    <div ref={groupRef} data-reveal-group className={className}>
      <RevealGroupContext value={isInView}>{children}</RevealGroupContext>
    </div>
  );
};

/** Delay of an item, from its place in its group. */
const getStaggerDelay = (item: HTMLElement): number => {
  const items = item
    .closest('[data-reveal-group]')
    ?.querySelectorAll('[data-reveal-item]');

  return Math.max(0, Array.from(items ?? []).indexOf(item)) * STAGGER;
};

const ITEM_TRANSITION = { ...REVEAL_TRANSITION, delay: getStaggerDelay };

/** One staggered item of a `RevealGroup`. */
export const RevealItem: FC<RevealProps> = ({ children, className }) => {
  const isGroupInView = useContext(RevealGroupContext);

  return (
    <m.div
      data-reveal-item
      className={className}
      initial={HIDDEN}
      animate={isGroupInView ? VISIBLE : undefined}
      transition={ITEM_TRANSITION}
    >
      {children}
    </m.div>
  );
};
