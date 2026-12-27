import { afterEach, beforeEach, describe, expect, test, vi } from 'bun:test';
import { cleanup, render, screen } from '@testing-library/react';
import { SlideTransition } from './SlideTransition';

type FakeAnimation = {
  element: Element;
  keyframes: Keyframe[];
  onfinish?: () => void;
  oncancel?: () => void;
  cancel: () => void;
};

const originalAnimate = Element.prototype.animate;
const originalMatchMedia = window.matchMedia;
let animations: FakeAnimation[] = [];

const renderStep = (stepIndex: number) => (
  <SlideTransition stepKey={`step-${stepIndex}`} stepIndex={stepIndex}>
    <input id="field" name="field" aria-label={`Step ${stepIndex}`} />
  </SlideTransition>
);

/** Start of the slide of the new step. */
const getEnteringTransform = () => String(animations[1].keyframes[0].transform);

beforeEach(() => {
  animations = [];
  Element.prototype.animate = function animate(
    this: Element,
    keyframes: Keyframe[]
  ) {
    const animation: FakeAnimation = {
      element: this,
      keyframes,
      cancel: () => animation.oncancel?.(),
    };
    animations.push(animation);
    return animation as unknown as Animation;
  } as unknown as typeof originalAnimate;
});

afterEach(() => {
  cleanup();
  Element.prototype.animate = originalAnimate;
  window.matchMedia = originalMatchMedia;
});

describe('SlideTransition', () => {
  test('stays still on the first render and within a step', () => {
    const { rerender } = render(renderStep(0));
    rerender(renderStep(0));

    expect(animations).toHaveLength(0);
  });

  test('slides forwards, then backwards', () => {
    const { rerender } = render(renderStep(0));
    rerender(renderStep(1));
    expect(getEnteringTransform()).toContain('calc(1 *');

    animations = [];
    rerender(renderStep(0));
    expect(getEnteringTransform()).toContain('calc(-1 *');
  });

  test('keeps an inert copy of the previous step until the end', () => {
    const { container, rerender } = render(renderStep(0));
    rerender(renderStep(1));

    const copy = container.querySelector('[inert]');
    expect(copy?.querySelector('[aria-label="Step 0"]')).toBeTruthy();
    expect(container.querySelectorAll('#field, [name="field"]')).toHaveLength(
      1
    );

    animations[0].onfinish?.();
    expect(container.querySelector('[inert]')).toBeNull();
    expect(screen.getByLabelText('Step 1')).not.toBeNull();
  });

  test('never stacks the copies of quick changes', () => {
    const { container, rerender } = render(renderStep(0));
    rerender(renderStep(1));
    rerender(renderStep(2));

    expect(container.querySelectorAll('[inert]')).toHaveLength(1);
  });

  test('does not move when the user prefers reduced motion', () => {
    window.matchMedia = vi.fn(() => ({
      matches: true,
    })) as unknown as typeof window.matchMedia;
    const { rerender } = render(renderStep(0));
    rerender(renderStep(1));

    expect(animations).toHaveLength(0);
  });
});
