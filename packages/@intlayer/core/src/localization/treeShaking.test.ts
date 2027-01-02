import { describe, expect, it } from 'bun:test';

/** Values the build plugins inject for a project without advanced routing. */
const DEFINE = {
  'process.env.INTLAYER_ROUTING_MODE': '"prefix-no-default"',
  'process.env.INTLAYER_ROUTING_REWRITE_RULES': '"false"',
  'process.env.INTLAYER_ROUTING_DOMAINS': '"false"',
  'process.env.INTLAYER_ROUTING_BASE_PATH': '"false"',
};

const bundle = async (
  name: string,
  define: Record<string, string>
): Promise<string> => {
  const { outputs } = await Bun.build({
    entrypoints: [`${import.meta.dir}/${name}.ts`],
    external: ['@intlayer/config/*', '@intlayer/types/*'],
    minify: { syntax: true, whitespace: true },
    target: 'browser',
    define,
  });

  return outputs[0]!.text();
};

/** Code that only serves the rewrite rules. */
const REWRITE_ENGINE = /literalPrefix|normalizedRulesCache/;

describe('tree-shaking of the routing helpers', () => {
  for (const name of [
    'proxyRouting',
    'getLocalizedUrl',
    'getMultilingualUrls',
    'getCanonicalPath',
    'localizeHref',
    'generateSitemap',
  ]) {
    it(`drops the rewrite engine from ${name} without rewrite rules`, async () => {
      expect(await bundle(name, {})).toMatch(REWRITE_ENGINE);
      expect(await bundle(name, DEFINE)).not.toMatch(REWRITE_ENGINE);
    });
  }

  it('drops the domain lookup from the proxy without domains', async () => {
    expect(await bundle('proxyRouting', {})).toContain('x-forwarded-host');
    expect(await bundle('proxyRouting', DEFINE)).not.toContain(
      'x-forwarded-host'
    );
  });

  it('drops the search params mode from a prefix mode', async () => {
    expect(await bundle('getPathWithoutLocale', DEFINE)).not.toContain(
      'URLSearchParams'
    );
  });
});
