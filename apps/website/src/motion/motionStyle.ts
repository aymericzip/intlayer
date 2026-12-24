import type { CSSProperties } from 'react';
import { isMotionValue, type MotionValue } from './motionValue';

type TransformValues = {
  x?: number | string;
  y?: number | string;
  scale?: number;
  scaleX?: number;
  scaleY?: number;
  /** In degrees. */
  rotateX?: number;
};

/** Style with the transforms written separately. Numbers are in pixels. */
export type TargetStyle = Omit<CSSProperties, keyof TransformValues> &
  TransformValues;

/** {@link TargetStyle} accepting motion values. */
export type MotionStyle = {
  [Key in keyof TargetStyle]:
    | TargetStyle[Key]
    | MotionValue<number>
    | MotionValue<string>;
};

/** In the order they are applied. */
const TRANSFORMS: readonly [
  name: keyof TransformValues,
  cssFunction: string,
  unit: string,
  neutral: number,
][] = [
  ['x', 'translateX', 'px', 0],
  ['y', 'translateY', 'px', 0],
  ['scale', 'scale', '', 1],
  ['scaleX', 'scaleX', '', 1],
  ['scaleY', 'scaleY', '', 1],
  ['rotateX', 'rotateX', 'deg', 0],
];

/** Current CSS of a motion style, its transforms merged into `transform`. */
export const resolveMotionStyle = (style: MotionStyle): CSSProperties => {
  const getValue = (value: unknown): unknown =>
    isMotionValue(value) ? value.get() : value;

  const {
    x: _x,
    y: _y,
    scale: _scale,
    scaleX: _scaleX,
    scaleY: _scaleY,
    rotateX: _rotateX,
    ...properties
  } = style;

  const resolvedStyle: CSSProperties = Object.fromEntries(
    Object.entries(properties).map(([name, value]) => [name, getValue(value)])
  );

  const transforms = TRANSFORMS.filter(([name]) => style[name] !== undefined);

  if (transforms.length === 0) return resolvedStyle;

  const transform = transforms
    .map(([name, cssFunction, unit, neutral]) => {
      const value = getValue(style[name]);

      if (value === neutral) return '';

      return `${cssFunction}(${typeof value === 'number' ? `${value}${unit}` : value})`;
    })
    .filter(Boolean)
    .join(' ');

  return { ...resolvedStyle, transform: transform || 'none' };
};

type StyleWrite = () => void;

const pendingWrites = new Set<StyleWrite>();

const runPendingWrites = () => {
  const writes = [...pendingWrites];
  pendingWrites.clear();

  for (const write of writes) write();
};

/**
 * Writes a style at the end of the current task: after the other measures of
 * the frame, so that none of them forces a layout, and once per element.
 */
export const scheduleStyleWrite = (write: StyleWrite): void => {
  if (pendingWrites.size === 0) queueMicrotask(runPendingWrites);

  pendingWrites.add(write);
};
