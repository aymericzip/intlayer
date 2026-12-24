import { describe, expect, it } from 'bun:test';
import {
  createHalfCircle,
  createRotation,
  getConvexHull,
  getPillOutline,
  projectPoint,
} from './projection';

describe('createRotation', () => {
  it('turns the front toward the right around y, toward the bottom around x', () => {
    const front = { x: 0, y: 0, z: 1 };

    expect(createRotation(0, Math.PI / 2)(front).x).toBeCloseTo(1);
    expect(createRotation(Math.PI / 2, 0)(front).y).toBeCloseTo(-1);
  });
});

describe('projectPoint', () => {
  const camera = { distance: 10, focalScale: 100, center: { x: 50, y: 50 } };

  it('flips the y axis and enlarges what comes closer', () => {
    expect(projectPoint({ x: 1, y: 1, z: 0 }, camera)).toEqual({
      x: 150,
      y: -50,
    });
    expect(projectPoint({ x: 1, y: 0, z: 5 }, camera).x).toBe(250);
  });
});

describe('getPillOutline', () => {
  it('spans the requested width and height', () => {
    const outline = getPillOutline(4, 1, createHalfCircle(8));
    const horizontal = outline.map(({ x }) => x);
    const vertical = outline.map(({ y }) => y);

    expect(Math.max(...horizontal)).toBeCloseTo(2);
    expect(Math.min(...horizontal)).toBeCloseTo(-2);
    expect(Math.max(...vertical)).toBeCloseTo(0.5);
    expect(Math.min(...vertical)).toBeCloseTo(-0.5);
  });
});

describe('getConvexHull', () => {
  it('drops the points inside the polygon', () => {
    const corners = [
      { x: 0, y: 0 },
      { x: 2, y: 0 },
      { x: 2, y: 2 },
      { x: 0, y: 2 },
    ];
    const hull = getConvexHull([...corners, { x: 1, y: 1 }]);

    expect(hull).toHaveLength(4);
    expect(hull).toEqual(expect.arrayContaining(corners));
  });
});
