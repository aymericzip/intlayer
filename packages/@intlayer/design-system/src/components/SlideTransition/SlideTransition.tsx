'use client';

import { cn } from '@utils/cn';
import { Component, createRef, type PropsWithChildren } from 'react';

const SLIDE_DURATION_MS = 420;
const SLIDE_EASING = 'cubic-bezier(0.32, 0.72, 0, 1)';

/** Keeps the slide short on wide screens. */
const SLIDE_DISTANCE = 'min(100%, 32rem)';

type SlideTransitionProps = PropsWithChildren<{
  /** Identifies the step: the content slides when it changes. */
  stepKey: string;
  /** Position of the step: a lower one than before slides backwards. */
  stepIndex: number;
  /** Classes of the element around the content. */
  className?: string;
}>;

/** Step about to be replaced, as last displayed. */
type LeavingStep = {
  element: HTMLElement;
  height: number;
};

/** Copies a step as a picture of itself, without effect on the page. */
const copyStep = (content: HTMLElement): HTMLElement => {
  const copy = content.cloneNode(true) as HTMLElement;

  copy.setAttribute('inert', '');
  copy.setAttribute('aria-hidden', 'true');

  for (const element of [copy, ...copy.querySelectorAll('*')]) {
    // A second `id` breaks labels, a second `name` unchecks radio buttons, and
    // an iframe would load again
    element.removeAttribute('id');
    element.removeAttribute('name');
    if (element.tagName === 'IFRAME') element.removeAttribute('src');
  }

  Object.assign(copy.style, {
    position: 'absolute',
    insetInline: '0',
    top: '0',
    pointerEvents: 'none',
  });

  return copy;
};

/**
 * Slides from a step of a flow to the next one, and the other way when going
 * back. The previous step leaves as a copy: its component is already
 * unmounted, so its effects cannot run twice.
 *
 * A class, because only `getSnapshotBeforeUpdate` reads the DOM before React
 * replaces it.
 *
 * @example
 * ```tsx
 * <SlideTransition stepKey={step} stepIndex={steps.indexOf(step)}>
 *   {step === 'form' ? <Form /> : <Confirmation />}
 * </SlideTransition>
 * ```
 */
export class SlideTransition extends Component<SlideTransitionProps> {
  private readonly containerRef = createRef<HTMLDivElement>();
  private readonly contentRef = createRef<HTMLDivElement>();
  private animations: Animation[] = [];

  override getSnapshotBeforeUpdate(
    previousProps: SlideTransitionProps
  ): LeavingStep | null {
    const container = this.containerRef.current;
    const content = this.contentRef.current;

    if (
      previousProps.stepKey === this.props.stepKey ||
      !container ||
      !content?.animate ||
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    ) {
      return null;
    }

    return { element: copyStep(content), height: container.offsetHeight };
  }

  override componentDidUpdate(
    previousProps: SlideTransitionProps,
    _previousState: unknown,
    leavingStep: LeavingStep | null
  ): void {
    if (leavingStep) {
      this.slide(
        leavingStep,
        this.props.stepIndex >= previousProps.stepIndex ? 1 : -1
      );
    }
  }

  override componentWillUnmount(): void {
    this.cancelAnimations();
  }

  private readonly cancelAnimations = (): void => {
    for (const animation of this.animations) animation.cancel();
    this.animations = [];
  };

  private readonly slide = (
    { element, height }: LeavingStep,
    direction: 1 | -1
  ): void => {
    const container = this.containerRef.current;
    const content = this.contentRef.current;
    if (!container || !content) return;

    // A quick second click replaces the slide in progress
    this.cancelAnimations();

    const isRightToLeft = getComputedStyle(container).direction === 'rtl';
    const sign = isRightToLeft ? -direction : direction;
    const getOffset = (side: number) =>
      `translateX(calc(${side} * ${SLIDE_DISTANCE}))`;
    const timing = { duration: SLIDE_DURATION_MS, easing: SLIDE_EASING };
    const nextHeight = container.offsetHeight;

    container.append(element);

    const leaving = element.animate(
      [
        { transform: 'none', opacity: 1 },
        { transform: getOffset(-sign), opacity: 0 },
      ],
      { ...timing, fill: 'forwards' }
    );
    const removeCopy = () => element.remove();
    leaving.onfinish = removeCopy;
    leaving.oncancel = removeCopy;

    this.animations = [
      leaving,
      content.animate(
        [
          { transform: getOffset(sign), opacity: 0 },
          { transform: 'none', opacity: 1 },
        ],
        timing
      ),
      // Clipped only during the slide, not to cut the focus rings after it
      container.animate(
        [
          { height: `${height}px`, overflowX: 'clip' },
          { height: `${nextHeight}px`, overflowX: 'clip' },
        ],
        timing
      ),
    ];
  };

  override render() {
    const { children, className } = this.props;

    return (
      <div ref={this.containerRef} className="relative w-full">
        <div ref={this.contentRef} className={cn('w-full', className)}>
          {children}
        </div>
      </div>
    );
  }
}
