import { afterAll, describe, expect, it } from 'bun:test';
import {
  mkdirSync,
  mkdtempSync,
  realpathSync,
  rmSync,
  symlinkSync,
  writeFileSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import type { IntlayerConfig } from '@intlayer/types/config';
import { loadContentDeclaration } from './loadContentDeclaration';

const root = realpathSync(mkdtempSync(join(tmpdir(), 'intlayer-workspace-')));

const writeFixture = (path: string, content: string) => {
  const filePath = join(root, path);
  mkdirSync(dirname(filePath), { recursive: true });
  writeFileSync(filePath, content);
  return filePath;
};

const linkPackage = (source: string, target: string) => {
  const link = join(root, target);
  mkdirSync(dirname(link), { recursive: true });
  symlinkSync(join(root, source), link, 'junction');
};

const bundle = writeFixture('intlayer.cjs', 'exports.key = "order";');

const loadDeclaration = (project: string, entry: string) =>
  loadContentDeclaration(
    entry,
    { system: { baseDir: join(root, project) }, build: {} } as IntlayerConfig,
    bundle
  );

afterAll(() => rmSync(root, { recursive: true, force: true }));

describe('loadContentDeclaration in a workspace', () => {
  it('bundles linked TypeScript packages and keeps their installed dependencies external', async () => {
    for (const title of ['Shop', 'Checkout', 'Shipping']) {
      const directory = title.toLowerCase();
      writeFixture(
        `${directory}/tsconfig.json`,
        JSON.stringify({
          compilerOptions: { paths: { 'copy/*': ['./src/copy/*'] } },
        })
      );
      writeFixture(
        `${directory}/src/copy/title.ts`,
        `export const title = '${title}';`
      );
    }

    writeFixture(
      'shop/package.json',
      JSON.stringify({
        dependencies: { '@shop/checkout': '^1.0.0', intlayer: '*' },
      })
    );
    writeFixture(
      'checkout/package.json',
      JSON.stringify({
        exports: { './steps': './src/steps.ts' },
        dependencies: { '@shop/shipping': 'workspace:*', formatter: '1.0.0' },
      })
    );
    writeFixture(
      'shipping/package.json',
      JSON.stringify({ main: './src/index.ts' })
    );
    linkPackage('checkout', 'node_modules/@shop/checkout');
    linkPackage('shipping', 'checkout/node_modules/@shop/shipping');
    // Only the library can require this package. Bundling it would change __dirname.
    const formatter = writeFixture(
      'checkout/node_modules/formatter/index.js',
      'module.exports = __dirname;'
    );
    writeFixture(
      'shipping/src/index.ts',
      "export { title as shippingTitle } from 'copy/title';"
    );
    writeFixture(
      'checkout/src/steps.ts',
      `
      import { title } from 'copy/title';
      import { shippingTitle } from '@shop/shipping';
      import formatter from 'formatter';
      export const steps = [title, shippingTitle, formatter];
    `
    );
    const entry = writeFixture(
      'shop/src/order.content.ts',
      `
      import { title } from 'copy/title';
      import { steps } from '@shop/checkout/steps';
      import { key } from 'intlayer';
      export default { key, content: [title, ...steps] };
    `
    );
    expect(await loadDeclaration('shop', entry)).toEqual({
      key: 'order',
      content: ['Shop', 'Checkout', 'Shipping', dirname(formatter)],
    });

    // A change in a linked project must invalidate the cached declaration.
    writeFixture(
      'shipping/src/copy/title.ts',
      "export const title = 'Delivery options';"
    );
    expect((await loadDeclaration('shop', entry))?.content).toEqual([
      'Shop',
      'Checkout',
      'Delivery options',
      dirname(formatter),
    ]);
  });

  it('resolves installed dependencies from the current project', async () => {
    writeFixture(
      'other/package.json',
      JSON.stringify({
        devDependencies: { formatter: '1.0.0' },
      })
    );
    const formatter = writeFixture(
      'other/node_modules/formatter/index.js',
      'module.exports = __dirname;'
    );
    const entry = writeFixture(
      'other/src/other.content.ts',
      `
      import formatter from 'formatter';
      export default { key: 'other', content: formatter };
    `
    );
    expect(await loadDeclaration('other', entry)).toEqual({
      key: 'other',
      content: dirname(formatter),
    });
  });

  it('keeps the peer dependencies of a linked package external', async () => {
    writeFixture(
      'themed/package.json',
      JSON.stringify({ dependencies: { '@shop/theme': '*' } })
    );
    writeFixture(
      'theme/package.json',
      JSON.stringify({
        main: './src/index.ts',
        peerDependencies: { formatter: '1.0.0' },
      })
    );
    writeFixture(
      'theme/src/index.ts',
      "export { default as formatter } from 'formatter';"
    );
    const formatter = writeFixture(
      'theme/node_modules/formatter/index.js',
      'module.exports = __dirname;'
    );
    linkPackage('theme', 'themed/node_modules/@shop/theme');
    const entry = writeFixture(
      'themed/src/themed.content.ts',
      `
      import { formatter } from '@shop/theme';
      export default { key: 'themed', content: formatter };
    `
    );
    const configuration = {
      system: { baseDir: join(root, 'themed') },
      build: {},
    } as IntlayerConfig;

    expect(
      await loadContentDeclaration(
        entry,
        configuration,
        join(root, 'intlayer.cjs')
      )
    ).toEqual({ key: 'themed', content: dirname(formatter) });
  });

  it('keeps a linked package that is already built external', async () => {
    writeFixture(
      'site/package.json',
      JSON.stringify({ dependencies: { '@shop/built': 'workspace:*' } })
    );
    writeFixture(
      'built/package.json',
      JSON.stringify({ main: './dist/index.js' })
    );
    // Bundling it would replace __dirname by the directory of the declaration
    const built = writeFixture(
      'built/dist/index.js',
      'module.exports = __dirname;'
    );
    linkPackage('built', 'site/node_modules/@shop/built');
    const entry = writeFixture(
      'site/src/site.content.ts',
      `
      import built from '@shop/built';
      export default { key: 'site', content: built };
    `
    );
    const configuration = {
      system: { baseDir: join(root, 'site') },
      build: {},
    } as IntlayerConfig;

    expect(
      await loadContentDeclaration(
        entry,
        configuration,
        join(root, 'intlayer.cjs')
      )
    ).toEqual({ key: 'site', content: dirname(built) });
  });
});
