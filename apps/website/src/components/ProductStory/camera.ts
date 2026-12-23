import { clamp } from './storyPosition';

/** Part of a screen to look at; `x` and `y` are its center, from 0 to 1. */
export type CameraFocus = { x: number; y: number; zoom: number };

/** The whole screen. */
export const FULL_VIEW: CameraFocus = { x: 0.5, y: 0.5, zoom: 1 };

/**
 * Translation bringing a focus point to the center of the frame, without
 * ever showing what is outside of the screen.
 *
 * @param center - Focus point on one axis, from 0 to 1.
 * @param zoom - Scale of the screen, 1 or more.
 * @returns The offset of the screen, in percent of its unscaled size.
 */
export const getCameraOffset = (center: number, zoom: number): number =>
  -clamp((center * zoom - 0.5) / Math.max(zoom - 1, Number.EPSILON)) *
  (zoom - 1) *
  100;
