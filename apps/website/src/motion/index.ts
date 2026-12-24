/**
 * Scroll and time animations of the website: the part of framer-motion it
 * needs, with the same names. Adapted from Motion (MIT License, Copyright (c)
 * 2018 Framer B.V.).
 */
export { type AnimationControls, animate } from './animate';
export type { BezierPoints } from './easing';
export type { Transition } from './enterAnimation';
export { m } from './m';
export type { MotionStyle, TargetStyle } from './motionStyle';
export {
  type MotionValue,
  useMotionValue,
  useMotionValueEvent,
  useTransform,
} from './motionValue';
export { useDrag } from './useDrag';
export { useInView } from './useInView';
export { useReducedMotion } from './useReducedMotion';
export { useScroll } from './useScroll';
