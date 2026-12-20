export const t = () => undefined;
export const msg = () => undefined;
export const ph = () => undefined;
export const defineMessage = () => undefined;
export const plural = () => undefined;
export const select = () => undefined;
export const selectOrdinal = () => undefined;

throw new Error(
  `The macro you imported from "@lingui/core/macro" is being executed outside the context of compilation. \n` +
    `This indicates that you don't configured correctly one of the "babel-plugin-macros" / "@lingui/swc-plugin" / "babel-plugin-lingui-macro" \n` +
    "Additionally, dynamic imports — e.g., `await import('@lingui/core/macro')` — are not supported."
);
