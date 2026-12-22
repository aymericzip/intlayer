import { describe, expect, it } from 'bun:test';
import { migrateIntlayerConfig } from './migrateIntlayerConfig';

const migrate = (
  content: string,
  extension = 'ts',
  options: Parameters<typeof migrateIntlayerConfig>[2] = {}
) => migrateIntlayerConfig(content, extension, options);

describe('migrateIntlayerConfig: content rules', () => {
  it('migrates the shared preset of the repository (§10.1)', () => {
    const { content, skippedKeys } =
      migrate(`import type { IntlayerConfig } from 'intlayer';

const config: IntlayerConfig = {
  content: {
    contentDir: ['./src', '@intlayer/design-system'],
    // Purged code
    codeDir: ['./src', '../../packages/@intlayer/design-system/dist'],
    formatCommand: 'bun x oxfmt "{{file}}"',
  },
  compiler: { output: ({ fileName }) => \`./\${fileName}.content.ts\` },
};

export default config;
`);

    expect(skippedKeys).toEqual([]);
    expect(content).toBe(`import type { IntlayerConfig } from 'intlayer';

const config: IntlayerConfig = {
  build: {
    formatCommand: 'bun x oxfmt "{{file}}"',
  },
  content: [{
    content: '/src/**/*.content.*',
  }, {
    content: '@intlayer/design-system/**/*.content.*',
  }, // Purged code
  {
    code: '../../packages/@intlayer/design-system/dist/**',
  }],
};

export default config;
`);
  });

  it('turns the compiler output, key prefix and fill into one rule', () => {
    const { content, movedKeys } = migrate(`export default {
  compiler: {
    enabled: true,
    output: ({ fileName, locale }) => \`./i18n/\${locale}/\${fileName}.content.json\`,
    dictionaryKeyPrefix: 'app-',
    noMetadata: true,
  },
  dictionary: { fill: './{{fileName}}.{{locale}}.content.json' },
};
`);

    expect(content).toContain('enabled: true');
    expect(content).toContain(`content: [{
    code: '**/*',
    content: ({ fileName, locale }) => \`./i18n/\${locale}/\${fileName}.content.json\`,
    key: ({ key }) => \`app-\${key}\`,
    fill: './{{fileName}}.{{locale}}.content.json',
  }]`);
    expect(content).not.toMatch(/noMetadata|dictionaryKeyPrefix|output/);
    expect(movedKeys.map(({ from }) => from)).toEqual([
      'compiler.output',
      'compiler.dictionaryKeyPrefix',
      'compiler.noMetadata',
      'dictionary.fill',
    ]);
  });

  it('writes the key prefix as a template outside of TypeScript', () => {
    const { content } = migrate(
      `{ "compiler": { "dictionaryKeyPrefix": "app-" } }`,
      'json'
    );

    expect(JSON.parse(content)).toEqual({
      content: [{ code: '**/*', key: 'app-{{key}}' }],
    });
  });

  it('converts the sync plugins and removes their imports', () => {
    const { content, removedPackages } = migrate(
      `import { syncJSON } from '@intlayer/sync-json-plugin';
import { loadPO } from '@intlayer/sync-po-plugin';
import { otherPlugin } from './plugin';

export default {
  plugins: [
    otherPlugin(),
    syncJSON({ source: ({ key, locale }) => \`./locales/\${locale}/\${key}.json\`, location: 'locales', format: 'icu' }),
    loadPO({ source: './vendor/{{locale}}.po', priority: -1 }),
  ],
};
`,
      'ts',
      { installedPackages: ['react', 'next-intl'] }
    );

    expect(content).not.toContain('@intlayer/sync-');
    expect(content).toContain('plugins: [otherPlugin()]');
    expect(content).toContain(`content: [{
    content: ({ key, locale }) => \`./locales/\${locale}/\${key}.json\`,
    name: 'locales',
    format: 'next-intl',
  }, {
    content: './vendor/{{locale}}.po',
    priority: -1,
    readOnly: true,
    key: 'index',
  }]`);
    expect(removedPackages).toEqual([
      '@intlayer/sync-json-plugin',
      '@intlayer/sync-po-plugin',
    ]);
  });

  it('keeps the split of a JSON plugin whose format does not split', () => {
    const { content } =
      migrate(`import { syncJSON } from '@intlayer/sync-json-plugin';

export default {
  plugins: [syncJSON({ source: './i18n/{{locale}}.json', format: 'react-intl' })],
};
`);

    expect(content).toContain('splitKeys: true');
  });

  it('keeps `icu` when several ICU libraries are installed', () => {
    const { content } = migrate(
      `import { syncJSON } from '@intlayer/sync-json-plugin';
export default { plugins: [syncJSON({ source: './m/{{locale}}.json', format: 'icu' })] };
`,
      'ts',
      { installedPackages: ['react-intl', '@lingui/core'] }
    );

    expect(content).toContain(`format: 'icu'`);
  });

  it('omits the compiler output equal to the fallback rule', () => {
    const { content, movedKeys } = migrate(`export default {
  compiler: { enabled: true, output: './{{fileName}}.content.ts' },
};
`);

    expect(content).not.toContain('content:');
    expect(movedKeys).toEqual([
      { from: 'compiler.output', to: 'removed: the default' },
    ]);
  });

  it('leaves what it cannot convert, with the reason', () => {
    const { content, skippedKeys } = migrate(`const directories = ['./src'];

export default {
  content: { contentDir: directories },
  compiler: { transformPattern: ['src/**/*.tsx'] },
};
`);

    expect(content).toContain('contentDir: directories');
    expect(content).toContain("transformPattern: ['src/**/*.tsx']");
    expect(skippedKeys.map(({ path }) => path)).toEqual(['content.contentDir']);
  });

  it('keeps the project root next to other directories', () => {
    const { content } = migrate(
      `export default { content: { contentDir: ['.', '@scope/ui'] } };`,
      'mjs'
    );

    expect(content).toContain(`content: '**/*.content.*'`);
    expect(content).toContain(`content: '@scope/ui/**/*.content.*'`);
  });

  it('writes the project root when a preset brings other rules', () => {
    const { content, notes } = migrate(
      `export default { preset: './base', content: { contentDir: ['.'] } };`,
      'mjs'
    );

    expect(content).toContain(`content: '**/*.content.*'`);
    expect(notes).toContain(
      '`content` replaces the rules of the preset: add those you keep to it.'
    );
  });

  it('drops the project root alone, the default', () => {
    expect(
      migrate(`export default { content: { contentDir: ['.'] } };`, 'mjs')
        .content
    ).toBe(`export default {};`);
  });

  it('keeps the comments of what it removes', () => {
    const { content } =
      migrate(`import { syncJSON } from '@intlayer/sync-json-plugin';

export default {
  plugins: [
    // syncJSON({ source: ({ locale }) => \`./old/\${locale}.json\` }),
    /** The messages of the app */
    syncJSON({
      format: 'i18next',
      source: ({ locale, key }) => \`./locales/\${locale}/\${key}.json\`,
    }),
  ],
};
`);

    expect(content).toContain('// syncJSON({ source:');
    expect(content).toContain('/** The messages of the app */');
    expect(content).not.toContain('sync-json-plugin');
  });

  it('follows the indentation of the file', () => {
    const { content } = migrate(
      `/**
 * Config
 */
export default {
    content: { contentDir: ['./src'] },
    editor: { enabled: false },
};
`,
      'mjs'
    );

    expect(content).toContain(
      `\n    content: [{\n        content: '/src/**/*.content.*',`
    );
  });

  it('keeps the comments of the plugin options', () => {
    const { content } =
      migrate(`import { syncJSON } from '@intlayer/sync-json-plugin';

export default {
  plugins: [
    syncJSON({
      format: 'i18next',
      // ./locales/en/home.json → dictionary \`home\`
      source: ({ key, locale }) => \`./locales/\${locale}/\${key}.json\`,
    }),
  ],
};
`);

    expect(content).toContain(
      '// ./locales/en/home.json → dictionary `home`\n    content:'
    );
  });

  it('reads the PO files of a Lingui project as lingui', () => {
    const { content } = migrate(
      `import { syncPO } from '@intlayer/sync-po-plugin';

export default {
  plugins: [syncPO({ source: ({ locale }) => \`./locales/\${locale}.po\` })],
};
`,
      'ts',
      { installedPackages: ['@lingui/core'] }
    );

    expect(content).toContain(`format: 'lingui'`);
  });

  it('leaves the plugins a rule cannot replace, with the reason', () => {
    const { content, skippedKeys } =
      migrate(`import { loadJSON, syncJSON } from '@intlayer/sync-json-plugin';

export default {
  plugins: [
    loadJSON({ source: ({ locale }) => \`./messages/\${locale}.ts\` }),
    syncJSON({ source: ({ locale }) => \`/other/app/\${locale}.json\` }),
    syncJSON({ source: ({ locale }) => \`./messages/\${locale}.json\` }),
  ],
};
`);

    expect(content).toContain(
      `import { loadJSON, syncJSON } from '@intlayer/sync-json-plugin'`
    );
    expect(content).toContain('`./messages/${locale}.ts`');
    expect(content).toContain('`/other/app/${locale}.json`');
    expect(content).toMatch(
      /content: \[\{\s+content: \(\{ locale \}\) => `\.\/messages\/\$\{locale\}\.json`/
    );
    expect(skippedKeys.map(({ reason }) => reason)).toEqual([
      expect.stringContaining('JS or TS files'),
      expect.stringContaining('absolute path'),
    ]);
  });

  it('keeps the key of a file that is not split', () => {
    const { content } =
      migrate(`import { syncJSON } from '@intlayer/sync-json-plugin';

export default {
  plugins: [syncJSON({ source: './i18n/{{locale}}/app.json', splitKeys: false })],
};
`);

    expect(content).toContain(`key: 'index'`);
  });

  it('changes nothing when run again', () => {
    const v9 = `import { syncJSON } from '@intlayer/sync-json-plugin';

export default {
  content: { contentDir: ['./src'], watch: false },
  compiler: { output: './{{fileName}}.i18n.content.json' },
  plugins: [syncJSON({ source: './messages/{{locale}}.json' })],
};
`;
    const once = migrate(v9).content;
    const twice = migrate(once);

    expect(twice.content).toBe(once);
    expect(twice.movedKeys).toEqual([]);
  });

  it('keeps a single v10 rule, and adds the converted ones after it', () => {
    const rule = "export default { content: { code: '../ds/**' } };";

    expect(migrate(rule)).toMatchObject({
      content: rule,
      skippedKeys: [],
      notes: [],
    });

    const { content, skippedKeys } = migrate(
      "export default { content: { code: '../ds/**' }, compiler: { output: './i18n/{{key}}.json' } };"
    );

    expect(skippedKeys).toEqual([]);
    expect(content).toContain("{ code: '../ds/**' }");
    expect(content).toContain("content: './i18n/{{key}}.json'");
    expect(content).not.toContain('compiler');
  });

  it('tells which custom extensions need a rule', () => {
    const getNotes = (extensions: string) =>
      migrate(`export default { content: { fileExtensions: ${extensions} } };`)
        .notes;

    expect(getNotes("['.content.ts', '.content.json']")).toEqual([]);
    expect(getNotes("['.content.ts', '.i18n.ts']")).toEqual([
      expect.stringContaining('.i18n.ts files are only read with a rule'),
    ]);
  });

  it('keeps a plugin setting the location of its dictionaries', () => {
    const plugin =
      "syncJSON({ source: './l/{{locale}}/{{key}}.json', location: 'hybrid' })";
    const { content, skippedKeys } = migrate(
      `export default { plugins: [${plugin}] };`
    );

    expect(content).toContain(plugin);
    expect(skippedKeys).toEqual([
      {
        path: 'plugins[0] (syncJSON)',
        reason: expect.stringContaining("`location: 'hybrid'`"),
      },
    ]);
  });
});
