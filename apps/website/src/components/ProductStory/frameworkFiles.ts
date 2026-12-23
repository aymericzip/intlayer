import type { Framework } from '~/components/LandingPage/FeaturesSection/FrameworkContext';
import type { StoryFile } from './StoryIDE';

/** File written differently in each framework. */
export type FrameworkFile = Record<Framework, StoryFile>;

/** File of a story: the same everywhere, or one per framework. */
export type StoryFileEntry = StoryFile | FrameworkFile;

const isFrameworkFile = (entry: StoryFileEntry): entry is FrameworkFile =>
  !('path' in entry);

/**
 * Files of a story as written with a framework.
 *
 * @param entries - Files of the story.
 * @param framework - Framework picked by the visitor.
 */
export const getFrameworkFiles = (
  entries: readonly StoryFileEntry[],
  framework: Framework
): StoryFile[] =>
  entries.map((entry) => (isFrameworkFile(entry) ? entry[framework] : entry));

/**
 * Index of the first file that depends on the framework.
 *
 * @param entries - Files of the story.
 */
export const getFrameworkFileIndex = (
  entries: readonly StoryFileEntry[]
): number => entries.findIndex(isFrameworkFile);
