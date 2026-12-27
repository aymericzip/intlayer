import { getOptions, isExternal } from '@utils/tsdown-config';
import { defineConfig } from 'tsdown';

/** Self-references stay imports, so `withNextI18n` can alias them. */
const isSelfReference = (id: string): boolean =>
  id.startsWith('@intlayer/next-i18next/');

export default defineConfig(
  getOptions({
    all: {
      deps: {
        neverBundle: (id: string) => isSelfReference(id) || isExternal(id),
      },
    },
  })
);
