export * from '#lingui-core-macro';
import * as macros from '#lingui-core-macro';

/** Babel's macro entry is only present in the Node implementation. */
export default (macros as typeof macros & { default: unknown }).default;
