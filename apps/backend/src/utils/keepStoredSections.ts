import { ensureMongoDocumentToObject } from '@utils/ensureMongoDocumentToObject';
import type { ProjectConfiguration } from '@/types/project.types';

/** Sections only `intlayer config push` sends. */
const PUSHED_SECTIONS = [
  'studio',
  'liveContent',
  'analytics',
] as const satisfies (keyof ProjectConfiguration)[];

/**
 * Keeps the stored sections a client does not know: the project form of
 * Studio sends the locales, the URLs and the AI options only, while the
 * configuration is replaced as a whole.
 *
 * @param configuration - Configuration sent by the client.
 * @param storedConfiguration - Configuration it replaces.
 */
export const keepStoredSections = <
  Configuration extends Partial<ProjectConfiguration>,
>(
  configuration: Configuration,
  storedConfiguration?: Partial<ProjectConfiguration> | null
): Configuration => {
  if (!storedConfiguration) return configuration;

  const stored = ensureMongoDocumentToObject(
    storedConfiguration
  ) as Partial<ProjectConfiguration>;
  const keptSections = PUSHED_SECTIONS.filter(
    (section) => !configuration[section] && stored[section]
  ).map((section) => [section, stored[section]]);

  return { ...configuration, ...Object.fromEntries(keptSections) };
};
