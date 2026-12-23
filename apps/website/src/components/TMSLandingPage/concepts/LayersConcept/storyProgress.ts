import { clamp, smoothStep } from '~/components/ProductStory/storyPosition';

/**
 * Delays the transition of the later layers, so the stack opens like a fan.
 *
 * @param position - Story position, see {@link getStoryPosition}.
 * @param layerIndex - Index of the layer, from the front.
 * @param layerCount - Number of layers.
 */
export const getLayerPosition = (
  position: number,
  layerIndex: number,
  layerCount: number
): number => {
  const stagger = 0.35;
  const step = Math.floor(position);
  const delay = (layerIndex / Math.max(1, layerCount - 1)) * stagger;

  return step + smoothStep(clamp((position - step - delay) / (1 - stagger)));
};
