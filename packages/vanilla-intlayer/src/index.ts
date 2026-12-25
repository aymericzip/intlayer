import type { LocalesValues } from '@intlayer/types/module_augmentation';
import type { IInterpreterPluginVanilla } from './plugins';

declare module '@intlayer/core/interpreter' {
  interface IInterpreterPlugin<
    T,
    S,
    L extends LocalesValues,
  > extends IInterpreterPluginVanilla<T, S, L> {}
}

export * from './client';
export { enableServerContentSelector } from './editor/serverContentSelector';
export * from './editor/useEditor';
export * from './getDictionary';
export * from './getDictionaryAsync';
export * from './getIntlayer';
export * from './plugins';
