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

/** Where the editor opens, skipping the list of contents. */
const EDITOR_OPENING = 0.6;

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
  start: Math.max(current, target === 0 ? 0 : EDITOR_OPENING),
  isPlayed: target > current,
});
