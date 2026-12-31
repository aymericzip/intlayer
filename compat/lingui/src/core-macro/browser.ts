export const t = () => undefined;
export const msg = () => undefined;
export const ph = () => undefined;
export const defineMessage = () => undefined;
export const plural = () => undefined;
export const select = () => undefined;
export const selectOrdinal = () => undefined;

throw new Error(
  '@lingui/core/macro only exists at build time and was loaded at runtime. ' +
    'Check that the lingui macro plugin (Babel or SWC) runs on this file, and import the macro statically.'
);
