import type { FlagDefinitions, FlagValues } from '@intlayer/types/flag';
import type { DictionaryRegistry } from '@intlayer/types/module_augmentation';

/** What `.intlayer` would hold, for a server that cannot write to disk. */
export type MemoryOutput = {
  /** Merged dictionaries, by key. */
  dictionaries: DictionaryRegistry;
  flagValues: FlagValues;
  flagDefinitions: FlagDefinitions;
};

const MEMORY_OUTPUTS_KEY = Symbol.for('intlayer.memoryOutputs');

type MemoryOutputsScope = typeof globalThis & {
  [MEMORY_OUTPUTS_KEY]?: Map<string, MemoryOutput>;
};

/**
 * Keeps the output of a project in memory. Held on `globalThis`, so the CJS and
 * ESM copies of this module share it.
 *
 * Only the server integrations call it: bundlers read `.intlayer` on disk.
 *
 * @param mainDir - `system.mainDir` of the project, which identifies it.
 * @param output - Dictionaries and flags to serve.
 */
export const setMemoryOutput = (
  mainDir: string,
  output: MemoryOutput
): void => {
  const scope = globalThis as MemoryOutputsScope;

  scope[MEMORY_OUTPUTS_KEY] ??= new Map();
  scope[MEMORY_OUTPUTS_KEY].set(mainDir, output);
};

/**
 * Output kept in memory for a project, `undefined` when it is served from disk.
 *
 * @param mainDir - `system.mainDir` of the project.
 */
export const getMemoryOutput = (mainDir: string): MemoryOutput | undefined =>
  (globalThis as MemoryOutputsScope)[MEMORY_OUTPUTS_KEY]?.get(mainDir);
