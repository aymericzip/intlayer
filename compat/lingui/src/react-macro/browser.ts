export const Trans = () => undefined;
export const Plural = () => undefined;
export const Select = () => undefined;
export const SelectOrdinal = () => undefined;
export const useLingui = () => undefined;

throw new Error(
  `The macro you imported from "@lingui/react/macro" is being executed outside the context of compilation. \n` +
    `This indicates that you don't configured correctly one of the "babel-plugin-macros" / "@lingui/swc-plugin" / "babel-plugin-lingui-macro" \n` +
    "Additionally, dynamic imports — e.g., `await import('@lingui/react/macro')` — are not supported."
);
