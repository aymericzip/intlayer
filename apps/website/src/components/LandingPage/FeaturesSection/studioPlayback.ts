/** Sections of the home page, in order. The names are the ones of their steps. */
export const FEATURE_SECTIONS = [
  'codebase',
  'compiler',
  'visual-editor',
  'translate',
  'test',
  'studio',
] as const;

export type FeatureSection = (typeof FEATURE_SECTIONS)[number];

export const getFeatureSection = (position: number): FeatureSection =>
  FEATURE_SECTIONS[Math.round(position)] ?? 'codebase';

/** Scenes of `CMSStudio`: a text rewritten on the page, then translated. */
const EDITOR_SCENE = 2;
const TRANSLATE_SCENE = 3;

const STUDIO_SCENES: Record<FeatureSection, number> = {
  codebase: 0,
  compiler: 0,
  'visual-editor': EDITOR_SCENE,
  translate: EDITOR_SCENE,
  test: EDITOR_SCENE,
  studio: TRANSLATE_SCENE,
};

/** Scene of Studio in a section, in front or behind another window. */
export const getStudioScene = (section: FeatureSection): number =>
  STUDIO_SCENES[section];

/** Longest part played before a scene: the editor opens without the list. */
const LONGEST_LEAD = 1.4;

export const SECONDS_PER_SCENE = 2;

/**
 * How Studio goes to a scene: played forward, or shown at once when the
 * visitor scrolls back.
 *
 * @param current - Scene shown now.
 * @param target - Scene to show.
 */
export const getPlayback = (
  current: number,
  target: number
): { start: number; isPlayed: boolean } => ({
  start: current > 0 ? current : Math.max(0, target - LONGEST_LEAD),
  isPlayed: target > current,
});
