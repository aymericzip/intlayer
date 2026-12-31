export const Trans = () => undefined;
export const Plural = () => undefined;
export const Select = () => undefined;
export const SelectOrdinal = () => undefined;
export const useLingui = () => undefined;

throw new Error(
  '@lingui/react/macro only exists at build time and was loaded at runtime. ' +
    'Check that the lingui macro plugin (Babel or SWC) runs on this file, and import the macro statically.'
);
