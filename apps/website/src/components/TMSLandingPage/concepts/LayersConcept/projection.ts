/** Minimal 3D math to draw flat shapes on a 2D canvas, without a 3D engine. */

export type Point2D = { x: number; y: number };

export type Point3D = { x: number; y: number; z: number };

export type Camera = {
  /** Distance from the camera to the origin, along the z axis. */
  distance: number;
  /** Pixels per world unit at the origin. */
  focalScale: number;
  /** Screen position of the origin, in pixels. */
  center: Point2D;
};

/**
 * Creates a rotation around the y axis, then around the x axis. The angles are
 * resolved once, however many points are rotated.
 */
export const createRotation = (
  rotationX: number,
  rotationY: number
): ((point: Point3D) => Point3D) => {
  const cosineX = Math.cos(rotationX);
  const sineX = Math.sin(rotationX);
  const cosineY = Math.cos(rotationY);
  const sineY = Math.sin(rotationY);

  return ({ x, y, z }) => {
    const depth = z * cosineY - x * sineY;

    return {
      x: x * cosineY + z * sineY,
      y: y * cosineX - depth * sineX,
      z: y * sineX + depth * cosineX,
    };
  };
};

/** Perspective projection: the y axis of the screen points down. */
export const projectPoint = (
  { x, y, z }: Point3D,
  { distance, focalScale, center }: Camera
): Point2D => {
  const scale = (focalScale * distance) / (distance - z);

  return { x: center.x + x * scale, y: center.y - y * scale };
};

/** Right half of a circle of radius 1, from bottom to top. */
export const createHalfCircle = (segments: number): Point2D[] =>
  Array.from({ length: segments + 1 }, (_, index) => {
    const angle = Math.PI * (index / segments - 0.5);

    return { x: Math.cos(angle), y: Math.sin(angle) };
  });

/**
 * Outline of a horizontal pill centered on the origin.
 *
 * @param width - Total width, at least `height`.
 * @param height - Total height, diameter of the half-circles.
 * @param halfCircle - Shape of the ends, see {@link createHalfCircle}.
 */
export const getPillOutline = (
  width: number,
  height: number,
  halfCircle: readonly Point2D[]
): Point2D[] => {
  const radius = height / 2;
  const shift = Math.max(0, width / 2 - radius);

  return [1, -1].flatMap((side) =>
    halfCircle.map(({ x, y }) => ({
      x: side * (shift + radius * x),
      y: side * radius * y,
    }))
  );
};

const getTurn = (origin: Point2D, first: Point2D, second: Point2D): number =>
  (first.x - origin.x) * (second.y - origin.y) -
  (first.y - origin.y) * (second.x - origin.x);

/**
 * Smallest convex polygon holding every point (monotone chain). It is the
 * silhouette of a projected convex solid.
 */
export const getConvexHull = (points: readonly Point2D[]): Point2D[] => {
  const sorted = [...points].sort(
    (first, second) => first.x - second.x || first.y - second.y
  );

  const buildChain = (chainPoints: readonly Point2D[]): Point2D[] => {
    const chain: Point2D[] = [];
    for (const point of chainPoints) {
      while (
        chain.length > 1 &&
        getTurn(chain[chain.length - 2], chain[chain.length - 1], point) <= 0
      ) {
        chain.pop();
      }
      chain.push(point);
    }
    // The last point starts the other chain
    chain.pop();
    return chain;
  };

  return [...buildChain(sorted), ...buildChain(sorted.reverse())];
};
