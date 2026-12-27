import { describe, expect, it } from 'bun:test';
import {
  updateNextConfigForNextI18next,
  updateNextConfigForNextIntl,
} from './configManipulation';

const ESM_CONFIG = 'const nextConfig = {};\n\nexport default nextConfig;\n';
const CJS_CONFIG = 'const nextConfig = {};\n\nmodule.exports = nextConfig;\n';

describe('updateNextConfigForNextI18next', () => {
  it('wraps the config with withNextI18n', () => {
    const updatedConfig = updateNextConfigForNextI18next(ESM_CONFIG, 'ts');

    expect(updatedConfig).toMatch(
      /import \{ withNextI18n \} from ["']@intlayer\/next-i18next\/plugin["']/
    );
    expect(updatedConfig).toContain('export default withNextI18n(nextConfig)');
  });
});

describe('updateNextConfigForNextIntl', () => {
  it('injects createNextIntl as a default import', () => {
    const updatedConfig = updateNextConfigForNextIntl(ESM_CONFIG, 'ts');

    expect(updatedConfig).toMatch(
      /import createNextIntl from ["']@intlayer\/next-intl\/plugin["']/
    );
    expect(updatedConfig).toContain('_withNextIntlayer(nextConfig)');
    expect(updateNextConfigForNextIntl(updatedConfig, 'ts')).toBe(
      updatedConfig
    );
  });

  it('destructures the named export in CommonJS', () => {
    expect(updateNextConfigForNextIntl(CJS_CONFIG, 'js')).toMatch(
      /const \{ createNextIntl \} = require\(["']@intlayer\/next-intl\/plugin["']\)/
    );
  });

  it('only redirects the source of an existing plugin import', () => {
    const updatedConfig = updateNextConfigForNextIntl(
      `import createNextIntlPlugin from 'next-intl/plugin';\n${ESM_CONFIG}`,
      'ts'
    );

    expect(updatedConfig).toMatch(
      /import createNextIntlPlugin from ["']@intlayer\/next-intl\/plugin["']/
    );
    expect(updatedConfig).not.toContain('_withNextIntlayer');
  });
});
