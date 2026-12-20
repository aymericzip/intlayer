import type { LocalesValues } from '@intlayer/types/module_augmentation';
import type { FC, PropsWithChildren } from 'react';
import { IntlayerClientContext } from '../src/client/IntlayerProvider';

/** Provides `locale` to the hooks reading the Intlayer client context. */
export const createLocaleWrapper =
  (locale: LocalesValues): FC<PropsWithChildren> =>
  ({ children }) => (
    <IntlayerClientContext.Provider value={{ locale, setLocale: () => {} }}>
      {children}
    </IntlayerClientContext.Provider>
  );
