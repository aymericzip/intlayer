/**
 * Splits a scroll progress into equal stages.
 *
 * @param progress - Scroll progress of the scene, from 0 to 1.
 * @param stageCount - Number of stages.
 * @returns The index of the current stage, within bounds.
 */
export const getStageIndex = (progress: number, stageCount: number): number =>
  Math.min(stageCount - 1, Math.max(0, Math.floor(progress * stageCount)));
