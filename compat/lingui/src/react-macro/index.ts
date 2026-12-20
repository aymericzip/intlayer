export * from '#lingui-react-macro';
import * as macros from '#lingui-react-macro';

/** Babel's macro entry is only present in the Node implementation. */
export default (macros as typeof macros & { default: unknown }).default;
