import { afterEach, beforeEach, describe, expect, it, spyOn } from 'bun:test';
import { cleanup, render } from '@testing-library/react';
import type { FC } from 'react';
import { useEasedLoopPause } from './useEasedLoopPause';

const Loop: FC = () => {
  const loopRef = useEasedLoopPause<HTMLDivElement>();

  return <div ref={loopRef} data-testid="loop" />;
};

describe('useEasedLoopPause', () => {
  const animation = { playbackRate: 1 };
  const originalGetAnimations = HTMLElement.prototype.getAnimations;
  let pendingFrame: FrameRequestCallback | null = null;
  let isHovered = false;
  let spies: { mockRestore: () => void }[] = [];

  const runFrame = (time: number) => {
    const callback = pendingFrame;
    pendingFrame = null;
    callback?.(time);
  };

  beforeEach(() => {
    animation.playbackRate = 1;
    pendingFrame = null;
    isHovered = false;
    HTMLElement.prototype.getAnimations = () => [
      animation as unknown as Animation,
    ];
    spies = [
      spyOn(HTMLElement.prototype, 'matches').mockImplementation(
        () => isHovered
      ),
      spyOn(globalThis, 'requestAnimationFrame').mockImplementation(
        (callback) => {
          pendingFrame = callback;
          return 1;
        }
      ),
      spyOn(globalThis, 'cancelAnimationFrame').mockImplementation(() => {
        pendingFrame = null;
      }),
    ];
  });

  afterEach(() => {
    cleanup();
    for (const spy of spies) spy.mockRestore();
    HTMLElement.prototype.getAnimations = originalGetAnimations;
  });

  it('slows down progressively on hover, then speeds back up', () => {
    const loop = render(<Loop />).getByTestId('loop');
    runFrame(0);
    expect(pendingFrame).toBeNull();

    isHovered = true;
    loop.dispatchEvent(new Event('pointerenter'));
    runFrame(1000);
    expect(animation.playbackRate).toBe(1);
    runFrame(1750);
    expect(animation.playbackRate).toBeCloseTo(0.5);
    runFrame(2600);
    expect(animation.playbackRate).toBe(0);
    expect(pendingFrame).toBeNull();

    isHovered = false;
    loop.dispatchEvent(new Event('pointerleave'));
    runFrame(5000);
    runFrame(5750);
    expect(animation.playbackRate).toBeCloseTo(0.5);
    runFrame(6600);
    expect(animation.playbackRate).toBe(1);
    expect(pendingFrame).toBeNull();
  });

  it('marks the element, and cancels the pending frame on unmount', () => {
    const { getByTestId, unmount } = render(<Loop />);
    expect(getByTestId('loop').dataset.easedLoop).toBe('');

    unmount();
    expect(pendingFrame).toBeNull();
  });
});
