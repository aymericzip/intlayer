import { expect, it } from 'bun:test';
import { tmpdir } from 'node:os';
import { transpileTSToCJS } from '@intlayer/config/file';
import type { CustomIntlayerConfig } from '@intlayer/types/config';
import { safeParseJS } from '#utils/safeParseJS';
import { repositoryConfigModules } from './repositoryConfigModules';

it('imports locales and TanStack rewrites outside the Studio workspace', async () => {
  const source = `
    import * as Locales from '@intlayer/types/locales';
    import { tanstackRouterRewrite } from 'intlayer/routing';

    export default {
      internationalization: {
        locales: [Locales.ENGLISH, Locales.FRENCH],
        defaultLocale: Locales.ENGLISH,
      },
      routing: {
        rewrite: tanstackRouterRewrite({
          '/{-$locale}/releases': { fr: '/{-$locale}/sorties' },
        }),
      },
    };
  `;

  const code = await transpileTSToCJS(source, 'intlayer.config.ts', {
    absWorkingDir: tmpdir(),
    packages: 'bundle',
    plugins: [repositoryConfigModules],
  });
  if (!code) throw new Error('Expected a bundled configuration');

  const configuration = await safeParseJS<CustomIntlayerConfig>(code);
  expect(configuration.internationalization).toEqual({
    locales: ['en', 'fr'],
    defaultLocale: 'en',
  });
  expect(configuration.routing?.rewrite).toMatchObject({
    url: {
      rules: [{ canonical: '/releases', localized: { fr: '/sorties' } }],
    },
  });
});
