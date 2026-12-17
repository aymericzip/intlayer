import type { FlagValues } from '@intlayer/types/flag';

/** Without the bundler alias, a client bundle holds no flag values. */
const NO_FLAG_VALUES: FlagValues = Object.freeze({}) as FlagValues;

export const getFlags = (): FlagValues => NO_FLAG_VALUES;
