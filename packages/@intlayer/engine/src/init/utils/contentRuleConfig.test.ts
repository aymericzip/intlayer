import { describe, expect, it } from 'bun:test';
import {
  addIntlayerConfigContentRule,
  toCatalogContentRule,
} from './contentRuleConfig';

const TS_CONFIG = `import type { IntlayerConfig } from 'intlayer';

const config: IntlayerConfig = {
  internationalization: { locales: ['en', 'fr'], defaultLocale: 'en' },
};

export default config;
`;

describe('toCatalogContentRule', () => {
  it('names the format after the installed library', () => {
    expect(
      toCatalogContentRule(
        {
          format: 'icu',
          sourceTemplate: './messages/${locale}.json',
          splitKeys: true,
        },
        ['next-intl']
      )
    ).toEqual({ content: '/messages/{{locale}}.json', format: 'next-intl' });
  });

  it('follows the convention of the library when `init` found none', () => {
    expect(
      toCatalogContentRule(
        { format: 'icu', sourceTemplate: './i18n/${locale}.json' },
        ['react-intl']
      )
    ).toEqual({ content: '/i18n/{{locale}}.json', format: 'react-intl' });
    expect(
      toCatalogContentRule(
        { format: 'vue-i18n', sourceTemplate: './locales/${locale}.json' },
        ['vue-i18n']
      )
    ).toEqual({ content: '/locales/{{locale}}.json', format: 'vue-i18n' });
  });

  it('writes `splitKeys` when it differs from the convention', () => {
    expect(
      toCatalogContentRule(
        {
          format: 'icu',
          sourceTemplate: './messages/${locale}.json',
          splitKeys: false,
        },
        ['next-intl']
      )
    ).toEqual({
      content: '/messages/{{locale}}.json',
      format: 'next-intl',
      splitKeys: false,
    });
  });

  it('reads lingui .po catalogs as lingui', () => {
    expect(
      toCatalogContentRule(
        {
          plugin: 'po',
          format: 'icu',
          sourceTemplate: './src/locales/${locale}/${key}.po',
        },
        ['@lingui/core']
      )
    ).toEqual({
      content: '/src/locales/{{locale}}/{{key}}.po',
      format: 'lingui',
    });
  });

  it('keeps plain Intlayer catalogs without a format', () => {
    expect(
      toCatalogContentRule(
        {
          format: 'intlayer',
          sourceTemplate: './locales/${locale}/${key}.json',
        },
        []
      )
    ).toEqual({ content: '/locales/{{locale}}/{{key}}.json' });
  });
});

describe('addIntlayerConfigContentRule', () => {
  it('writes the path as a function in TypeScript', () => {
    const updated = addIntlayerConfigContentRule(TS_CONFIG, 'ts', {
      content: '/messages/{{locale}}.json',
      format: 'next-intl',
    });

    expect(updated).toContain(
      'content: ({ locale }) => `/messages/${locale}.json`'
    );
    expect(updated).toContain(`format: "next-intl"`);
  });

  it('writes the template in JavaScript and JSON', () => {
    const rule = { code: '**/*', content: './{{fileName}}.content.json' };

    expect(addIntlayerConfigContentRule(TS_CONFIG, 'mjs', rule)).toContain(
      `content: "./{{fileName}}.content.json"`
    );
    expect(
      JSON.parse(addIntlayerConfigContentRule('{}', 'json', rule))
    ).toEqual({
      content: [rule],
    });
  });

  it('turns a single rule into a list', () => {
    const rule = { content: '/messages/{{locale}}.json' };
    const updated = addIntlayerConfigContentRule(
      `export default { content: { exclude: ['**/*.stories.*'] } };`,
      'mjs',
      rule
    );

    expect(updated).toContain("content: [{ exclude: ['**/*.stories.*'] }, {");
    expect(
      JSON.parse(
        addIntlayerConfigContentRule(
          JSON.stringify({ content: { format: 'icu', exclude: ['dist'] } }),
          'json',
          rule
        )
      )
    ).toEqual({ content: [{ format: 'icu', exclude: ['dist'] }, rule] });
  });

  it('is idempotent', () => {
    const rule = { content: '/locales/{{locale}}/{{key}}.json' };
    const once = addIntlayerConfigContentRule(TS_CONFIG, 'ts', rule);

    expect(addIntlayerConfigContentRule(once, 'ts', rule)).toBe(once);
  });

  it('migrates a v9 configuration first', () => {
    const updated = addIntlayerConfigContentRule(
      `export default { compiler: { output: './{{fileName}}.content.json' } };`,
      'mjs',
      { content: '/messages/{{locale}}.json' }
    );

    expect(updated).not.toContain('compiler');
    expect(updated).toContain('./{{fileName}}.content.json');
    expect(updated).toContain('/messages/{{locale}}.json');
  });
});
