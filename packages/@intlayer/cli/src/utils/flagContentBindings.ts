import type { FlagAPI } from '@intlayer/api';
import { buildFlagDefinitions } from '@intlayer/core/flags';
import type { ExperimentsConfig } from '@intlayer/types/flag';

/** Dictionaries and tables following a flag. */
export type FlagContentBinding = { dictionaries: string[]; tables: string[] };

/**
 * Content following each flag in `experiments`, as `intlayer push` sends it.
 *
 * @param experiments - The `experiments` of the configuration.
 */
export const getFlagContentBindings = (
  experiments: ExperimentsConfig | undefined
): Record<string, FlagContentBinding> => {
  const bindings: Record<string, FlagContentBinding> = {};

  for (const [flagKey, definition] of Object.entries(
    buildFlagDefinitions(experiments)
  )) {
    if (!definition.content) continue;

    bindings[flagKey] = {
      dictionaries: [...(definition.content.dictionaries ?? [])],
      tables: [...(definition.content.tables ?? [])],
    };
  }

  return bindings;
};

/** Dictionary or table followed by both a configuration flag and a CMS flag. */
export type FlagContentConflict = {
  type: 'dictionary' | 'table';
  name: string;
  /** Flag of the configuration. */
  flagKey: string;
  /** Content flag created in the CMS. */
  contentFlagKey: string;
};

/**
 * Dictionaries and tables that a configuration flag and a CMS content flag
 * both drive: only one of them applies at runtime.
 *
 * @param flags - Flags of the environment, after the push.
 */
export const findFlagContentConflicts = (
  flags: readonly Pick<FlagAPI, 'key' | 'kind' | 'content'>[]
): FlagContentConflict[] => {
  const conflicts: FlagContentConflict[] = [];
  const contentFlags = flags.filter((flag) => flag.kind === 'content');

  for (const flag of flags) {
    if (flag.kind === 'content') continue;

    for (const contentFlag of contentFlags) {
      for (const [type, field] of [
        ['dictionary', 'dictionaries'],
        ['table', 'tables'],
      ] as const) {
        for (const name of flag.content?.[field] ?? []) {
          if (contentFlag.content?.[field]?.includes(name)) {
            conflicts.push({
              type,
              name,
              flagKey: flag.key,
              contentFlagKey: contentFlag.key,
            });
          }
        }
      }
    }
  }

  return conflicts;
};
