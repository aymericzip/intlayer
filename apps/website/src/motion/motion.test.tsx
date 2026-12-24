import { describe, expect, it, spyOn } from 'bun:test';
import { renderToString } from 'react-dom/server';
import { animate } from './animate';
import { applyElasticity, isAtRest, stepRelease } from './dragPhysics';
import { ease, getSpringTiming } from './easing';
import { interpolate } from './interpolate';
import { m } from './m';
import { resolveMotionStyle } from './motionStyle';
import { createMotionValue, useTransform } from './motionValue';
import { getScrollProgress } from './scrollProgress';

describe('ease', () => {
  it('matches the CSS curves', () => {
    expect(ease(0.3, 'linear')).toBe(0.3);
    expect(ease(0.5, 'easeInOut')).toBeCloseTo(0.5, 5);
    expect(ease(0.5, [0.17, 0.67, 0.83, 0.67])).toBeCloseTo(0.627, 2);
    expect([ease(0, 'easeOut'), ease(1, 'easeOut')]).toEqual([0, 1]);
  });
});

describe('getSpringTiming', () => {
  it('goes past the target, then ends on it', () => {
    const { duration, easing } = getSpringTiming({
      stiffness: 500,
      damping: 25,
    });
    const positions = easing.slice(7, -1).split(', ').map(Number);

    expect(duration).toBeWithin(0.2, 1);
    expect(Math.max(...positions)).toBeGreaterThan(1);
    expect(positions.at(-1)).toBe(1);
  });
});

describe('interpolate', () => {
  it('maps a range and stops at its ends', () => {
    expect(interpolate(0.5, [0, 1], [42, 0])).toBe(21);
    expect(interpolate(-1, [0, 1], [42, 0])).toBe(42);
    expect(interpolate(2, [0, 1], [42, 0])).toBe(0);
  });

  it('mixes values of the same unit and finds its segment', () => {
    expect(interpolate(0.5, [0, 1], ['-3%', '0%'])).toBe('-1.5%');
    expect(interpolate(1.5, [0, 1, 2], [0, 10, 20])).toBe(15);
  });
});

describe('getScrollProgress', () => {
  const measures = { targetTop: 1000, targetHeight: 500, viewportHeight: 800 };

  it('goes from the first offset to the second', () => {
    const getProgress = (scrollTop: number) =>
      getScrollProgress({ ...measures, scrollTop }, ['start end', 'start 25%']);

    expect(getProgress(0)).toBe(0);
    expect(getProgress(200)).toBe(0);
    expect(getProgress(500)).toBeCloseTo(0.5);
    expect(getProgress(800)).toBe(1);
    expect(getProgress(5000)).toBe(1);
  });
});

describe('resolveMotionStyle', () => {
  it('merges the transforms in order and reads the motion values', () => {
    expect(
      resolveMotionStyle({
        rotateX: createMotionValue(42),
        scale: 0.5,
        y: '10%',
        opacity: createMotionValue(0.2),
      })
    ).toEqual({
      transform: 'translateY(10%) scale(0.5) rotateX(42deg)',
      opacity: 0.2,
    });
  });

  it('has no transform at rest', () => {
    expect(resolveMotionStyle({ x: 0, scale: 1 })).toEqual({
      transform: 'none',
    });
  });
});

describe('animate', () => {
  it('ends at once without a duration', () => {
    const position = createMotionValue(0);
    let isComplete = false;

    animate(position, 3, {
      duration: 0,
      onComplete: () => {
        isComplete = true;
      },
    });

    expect(position.get()).toBe(3);
    expect(isComplete).toBe(true);
  });

  it('starts its clock on the first frame, and stops on demand', () => {
    const frames: FrameRequestCallback[] = [];
    globalThis.requestAnimationFrame ??= () => 0;
    const request = spyOn(
      globalThis,
      'requestAnimationFrame'
    ).mockImplementation((callback) => frames.push(callback));
    const position = createMotionValue(0);
    const values: number[] = [];

    animate(position, 10, {
      duration: 1,
      ease: 'linear',
      onUpdate: (value) => values.push(value),
    });
    for (const time of [5000, 5500, 6000]) frames.shift()?.(time);

    expect(values).toEqual([0, 5, 10]);
    expect(frames).toHaveLength(0);
    request.mockRestore();
  });
});

describe('dragged elements', () => {
  const bounds = { minimum: 0, maximum: 100 };

  it('resist past their bounds', () => {
    expect(applyElasticity(50, bounds)).toBe(50);
    expect(applyElasticity(200, bounds)).toBe(110);
    expect(applyElasticity(-100, bounds)).toBe(-10);
  });

  it.each([
    [50, 0, 50],
    [50, 200, 70],
    [90, 3000, 100],
    [-10, 0, 0],
  ])(
    'released at %p with a velocity of %p, stop near %p',
    (position, velocity, end) => {
      let state = { position, velocity };
      let stepCount = 0;

      while (!isAtRest(state, bounds) && stepCount < 1000) {
        state = stepRelease(state, bounds, 1 / 60);
        stepCount += 1;
      }

      expect(stepCount).toBeLessThan(300);
      expect(Math.abs(state.position - end)).toBeLessThan(1.5);
    }
  );
});

describe('m', () => {
  it('renders the current motion values', () => {
    const Bar = () => {
      const scaleX = useTransform(createMotionValue(0.5), [0, 1], [0, 1]);

      return <m.div style={{ width: '50%', scaleX }} />;
    };

    expect(renderToString(<Bar />)).toBe(
      '<div style="width:50%;transform:scaleX(0.5)"></div>'
    );
  });

  it('renders the first style on the server', () => {
    expect(
      renderToString(
        <m.span initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} />
      )
    ).toBe('<span style="opacity:0;transform:translateY(8px)"></span>');
    expect(
      renderToString(<m.span initial={false} animate={{ opacity: 1 }} />)
    ).toBe('<span style="opacity:1"></span>');
  });
});

describe('createMotionValue', () => {
  it('notifies the changes only, until unsubscribed', () => {
    const value = createMotionValue(0);
    const changes: number[] = [];
    const unsubscribe = value.on('change', (next) => changes.push(next));

    value.set(0);
    value.set(1);
    unsubscribe();
    value.set(2);

    expect(changes).toEqual([1]);
  });
});
