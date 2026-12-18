import type { FlagDefinitions, FlagValues } from '@intlayer/types/flag';

/** Without the bundler alias, a client bundle holds no flag values. */
const NO_FLAG_VALUES: FlagValues = Object.freeze({}) as FlagValues;

export const getFlags = (): FlagValues => NO_FLAG_VALUES;

const NO_FLAG_DEFINITIONS: FlagDefinitions = Object.freeze(
  {}
) as FlagDefinitions;

export const getFlagDefinitions = (): FlagDefinitions => NO_FLAG_DEFINITIONS;
