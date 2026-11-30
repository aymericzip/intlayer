import { getOptions, isExternal } from '@utils/tsdown-config';
import { defineConfig, type UserConfig } from 'tsdown';

const [esm, , types] = getOptions({
  all: {
    deps: {
      neverBundle: (id: string) => id.startsWith('#lingui-') || isExternal(id),
    },
  },
});

export default defineConfig([esm, types] as UserConfig[]);
