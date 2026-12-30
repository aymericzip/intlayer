import { describe, expect, it } from 'bun:test';
import { migrateIntlayerConfig } from './migrateIntlayerConfig';

const V9_TS_CONFIG = `import { type IntlayerConfig, Locales } from 'intlayer';

const config: IntlayerConfig = {
  internationalization: {
    locales: [Locales.ENGLISH],
    defaultLocale: Locales.ENGLISH,
  },
  editor: {
    /** Whether the visual editor is enabled */
    enabled: process.env.NODE_ENV !== 'production',
    applicationURL: 'http://localhost:3000',
    editorURL: 'http://localhost:8000',
    cmsURL: 'https://cms.example.com',
    backendURL: 'https://api.example.com',
    clientId: process.env.INTLAYER_CLIENT_ID,
    clientSecret: process.env.INTLAYER_CLIENT_SECRET,
    dictionaryPriorityStrategy: 'distant_first',
    liveSync: true,
    liveSyncURL: 'http://localhost:4000',
    liveSyncPort: 4100,
  },
  build: { minify: true },
};

export default config;
`;

describe('migrateIntlayerConfig', () => {
  it('moves every v9 editor key to its v10 section, values kept as written', () => {
    const { content, movedKeys, skippedKeys } = migrateIntlayerConfig(
      V9_TS_CONFIG,
      'ts'
    );

    expect(skippedKeys).toEqual([]);
    expect(movedKeys).toContainEqual({
      from: 'editor.clientSecret',
      to: 'auth.clientSecret',
    });
    expect(movedKeys).toContainEqual({
      from: 'editor.liveSync',
      to: 'liveContent.enabled',
    });
    expect(movedKeys).toHaveLength(10);

    expect(content).toContain(
      `  auth: {
    applicationURL: 'http://localhost:3000',
    backendURL: 'https://api.example.com',
    clientId: process.env.INTLAYER_CLIENT_ID,
    clientSecret: process.env.INTLAYER_CLIENT_SECRET,
  },`
    );
    expect(content).toContain('/** Whether the visual editor is enabled */');
    expect(content).toContain("url: 'http://localhost:8000'");
    expect(content).toContain("url: 'https://cms.example.com'");
    expect(content).toContain("backendURL: 'https://api.example.com'");
    expect(content).toContain("dictionaryPriorityStrategy: 'distant_first'");
    expect(content).toContain('enabled: true');
    expect(content).toContain("url: 'http://localhost:4000'");
    expect(content).toContain('port: 4100');
    expect(content).not.toMatch(
      /editorURL|cmsURL|liveSyncURL|liveSyncPort|liveSync: true/
    );
    // Untouched sections keep their content
    expect(content).toContain('build: { minify: true }');
  });

  it('orders the sections auth, editor, studio, liveContent', () => {
    const { content } = migrateIntlayerConfig(V9_TS_CONFIG, 'ts');

    const sectionIndexes = ['auth:', 'editor:', 'studio:', 'liveContent:'].map(
      (section) => content.indexOf(section)
    );

    expect(sectionIndexes).toEqual(
      [...sectionIndexes].sort((first, second) => first - second)
    );
  });

  it('adds no blank line around the moved keys', () => {
    const { content } = migrateIntlayerConfig(
      `export default {
  internationalization: {
    locales: ['en'],
  },
  editor: {
    // URL of the application
    applicationURL: 'http://localhost:3000',
    clientId: process.env.INTLAYER_CLIENT_ID,
    liveSync: true,
  },
};
`,
      'ts'
    );

    expect(content).not.toMatch(/\n\s*\n\s+\S/);
    expect(content).toContain(
      `  auth: {
    // URL of the application
    applicationURL: 'http://localhost:3000',
    clientId: process.env.INTLAYER_CLIENT_ID,
  },
  liveContent: {`
    );
  });

  it.each([
    'export default config as unknown as IntlayerConfig;',
    'export default defineConfig(config);',
    'export default defineConfig(config satisfies IntlayerConfig);',
    'module.exports = config;',
  ])('follows the configuration exported by `%s`', (exportStatement) => {
    const { content, movedKeys } = migrateIntlayerConfig(
      `export const config = { editor: { clientId: 'id' } };\n\n${exportStatement}\n`,
      'ts'
    );

    expect(movedKeys).toEqual([
      { from: 'editor.clientId', to: 'auth.clientId' },
    ]);
    expect(content).toContain('auth:');
    expect(content).toContain(exportStatement);
  });

  it('reports a file whose configuration is not found', () => {
    const { movedKeys, skippedKeys } = migrateIntlayerConfig(
      `import { createConfig } from './createConfig';\n\nexport default createConfig();\n`,
      'ts'
    );

    expect(movedKeys).toEqual([]);
    expect(skippedKeys).toEqual([
      {
        path: 'The configuration',
        reason: expect.stringContaining('does not export an object literal'),
      },
    ]);
  });

  it('keeps the blank lines written in the source', () => {
    const { content } = migrateIntlayerConfig(
      `export default {
  internationalization: { locales: ['en'] },

  editor: { applicationURL: 'http://localhost:3000' },

  build: { minify: true },
};
`,
      'ts'
    );

    expect(content).toContain(`internationalization: { locales: ['en'] },

  auth: {
    applicationURL: 'http://localhost:3000',
  },

  build: { minify: true },`);
  });

  it('removes `editor` once all its keys moved', () => {
    const { content } = migrateIntlayerConfig(
      `export default {
  editor: { applicationURL: 'http://localhost:3000' },
};
`,
      'mjs'
    );

    expect(content).not.toContain('editor');
    expect(content).toContain("applicationURL: 'http://localhost:3000'");
  });

  it('keeps the comments attached to an emptied `editor`', () => {
    const { content } = migrateIntlayerConfig(
      `export default {
  editor: {
    applicationURL: process.env.VITE_SITE_URL,
  },
  // routing: {
  //   mode: 'prefix-all',
  // },
};
`,
      'ts'
    );

    expect(content).toContain("// routing: {\n  //   mode: 'prefix-all',");
    expect(content).toContain('applicationURL: process.env.VITE_SITE_URL');
  });

  it('reaches the object through `satisfies` and `defineConfig`', () => {
    const satisfiesConfig = migrateIntlayerConfig(
      `export default {
  editor: { liveSync: true },
} satisfies IntlayerConfig;
`,
      'ts'
    );
    const definedConfig = migrateIntlayerConfig(
      `module.exports = defineConfig({ editor: { clientId: 'id' } });\n`,
      'cjs'
    );

    expect(satisfiesConfig.content).toContain('liveContent: {');
    expect(satisfiesConfig.content).toContain('} satisfies IntlayerConfig;');
    expect(definedConfig.content).toContain("auth: {\n    clientId: 'id'");
  });

  it('migrates a JSON configuration with comments', () => {
    const { content } = migrateIntlayerConfig(
      `{
  // Visual editor
  "editor": {
    "enabled": false,
    "applicationURL": "http://localhost:3000",
    "liveSyncURL": "http://localhost:4000"
  }
}
`,
      'json'
    );

    expect(content.startsWith('{')).toBe(true);
    expect(content).toContain('// Visual editor');
    expect(content).toContain('"auth": {');
    expect(content).toContain('"applicationURL": "http://localhost:3000"');
    expect(content).toContain('"liveContent": {');
    expect(content).toContain('"url": "http://localhost:4000"');
    expect(content).not.toContain('liveSyncURL');
  });

  it('renames `editorURL` when `cmsURL` is declared before it', () => {
    const { content, skippedKeys } = migrateIntlayerConfig(
      `export default {
  editor: {
    enabled: true,
    cmsURL: 'http://localhost:3000',
    editorURL: 'http://localhost:8000',
  },
};
`,
      'ts'
    );

    expect(skippedKeys).toEqual([]);
    expect(content).toBe(`export default {
  editor: {
    enabled: true,
    url: 'http://localhost:8000',
  },
  studio: {
    url: 'http://localhost:3000',
  },
};
`);
  });

  it('keeps `editorURL` when `editor.url` is set next to `cmsURL`', () => {
    const { content, skippedKeys } = migrateIntlayerConfig(
      `export default {
  editor: {
    cmsURL: 'http://localhost:3000',
    editorURL: 'http://localhost:8000',
    url: 'http://localhost:9000',
  },
};
`,
      'ts'
    );

    expect(skippedKeys).toEqual([
      { path: 'editor.editorURL', reason: '`editor.url` is already set' },
    ]);
    expect(content).toContain("url: 'http://localhost:9000'");
  });

  it('keeps a key whose v10 path is already set, and reports it', () => {
    const { content, skippedKeys } = migrateIntlayerConfig(
      `export default {
  auth: { clientId: 'v10-id' },
  editor: { clientId: 'v9-id' },
};
`,
      'ts'
    );

    expect(skippedKeys).toEqual([
      { path: 'editor.clientId', reason: '`auth.clientId` is already set' },
    ]);
    expect(content).toContain("editor: { clientId: 'v9-id' }");
  });

  it('reports an editor section it cannot read', () => {
    const { skippedKeys, movedKeys } = migrateIntlayerConfig(
      `export default { editor: sharedEditorConfig };\n`,
      'ts'
    );

    expect(movedKeys).toEqual([]);
    expect(skippedKeys[0]?.path).toBe('editor');
  });

  it('expands a renamed shorthand property', () => {
    const { content } = migrateIntlayerConfig(
      `const liveSyncURL = process.env.LIVE_SYNC_URL;
export default { editor: { liveSyncURL } };
`,
      'ts'
    );

    expect(content).toContain('url: liveSyncURL');
  });

  it('renames the Studio section before moving v9 editor fields into it', () => {
    const { content, movedKeys } = migrateIntlayerConfig(
      '{"cms":{"enabled":false},"editor":{"backendURL":"https://api.example.com"}}',
      'json'
    );

    expect(JSON.parse(content)).toEqual({
      auth: { backendURL: 'https://api.example.com' },
      studio: { enabled: false },
    });
    expect(movedKeys).toContainEqual({ from: 'cms', to: 'studio' });
    expect(migrateIntlayerConfig(content, 'json').content).toBe(content);
  });

  it('moves studio.backendURL to auth, value and comment kept as written', () => {
    const { content, movedKeys, skippedKeys } = migrateIntlayerConfig(
      `export default {
  auth: {
    clientId: process.env.INTLAYER_CLIENT_ID,
  },
  studio: {
    url: 'https://studio.example.com',
    // Self-hosted backend
    backendURL: process.env.INTLAYER_BACKEND_URL,
  },
};
`,
      'ts'
    );

    expect(content).toBe(`export default {
  auth: {
    clientId: process.env.INTLAYER_CLIENT_ID,
    // Self-hosted backend
    backendURL: process.env.INTLAYER_BACKEND_URL,
  },
  studio: {
    url: 'https://studio.example.com',
  },
};
`);
    expect(movedKeys).toEqual([
      { from: 'studio.backendURL', to: 'auth.backendURL' },
    ]);
    expect(skippedKeys).toEqual([]);
    expect(migrateIntlayerConfig(content, 'ts').movedKeys).toEqual([]);
  });

  it('moves the backendURL of a cms section and drops the emptied studio', () => {
    const { content } = migrateIntlayerConfig(
      '{"cms":{"backendURL":"https://api.example.com"}}',
      'json'
    );

    expect(JSON.parse(content)).toEqual({
      auth: { backendURL: 'https://api.example.com' },
    });
  });

  it('keeps studio.backendURL when auth.backendURL is already set', () => {
    const source =
      "export default { auth: { backendURL: 'a' }, studio: { backendURL: 'b' } };";
    const { content, skippedKeys } = migrateIntlayerConfig(source, 'ts');

    expect(content).toBe(source);
    expect(skippedKeys[0]?.path).toBe('studio.backendURL');
  });

  it('preserves the value of a shorthand cms property', () => {
    const { content } = migrateIntlayerConfig('export default { cms };', 'ts');

    expect(content).toContain('studio: cms');
  });

  it('reports conflicting sections without overwriting either', () => {
    const source = 'export default { cms: oldSettings, studio: newSettings };';
    const { content, skippedKeys } = migrateIntlayerConfig(source, 'ts');

    expect(content).toBe(source);
    expect(skippedKeys[0]?.path).toBe('cms');
  });

  it('renames the liveSync section to liveContent', () => {
    const { content, movedKeys } = migrateIntlayerConfig(
      '{"liveSync":{"enabled":true}}',
      'json'
    );

    expect(JSON.parse(content)).toEqual({ liveContent: { enabled: true } });
    expect(movedKeys).toEqual([{ from: 'liveSync', to: 'liveContent' }]);
  });

  it('moves the build paths to system and drops the emptied build', () => {
    const { content, movedKeys } = migrateIntlayerConfig(
      `export default {
  build: { codeDir: ['./src'], outputFormat: ['esm'] },
};
`,
      'ts'
    );

    expect(content).toBe(`export default {
  system: {
    outputFormat: ['esm'],
  },
};
`);
    expect(movedKeys).toEqual([
      {
        from: 'build.codeDir',
        to: 'removed: the code of the project is always read',
      },
      { from: 'build.outputFormat', to: 'system.outputFormat' },
    ]);
  });

  it('moves build.importMode to dictionary', () => {
    const { content, movedKeys } = migrateIntlayerConfig(
      `export default {
  dictionary: { priority: 1 },
  build: { importMode: 'dynamic', optimize: true },
};
`,
      'ts'
    );

    expect(content).toBe(`export default {
  dictionary: {
    priority: 1,
    importMode: 'dynamic',
  },
  build: {
    optimize: true,
  },
};
`);
    expect(movedKeys).toEqual([
      { from: 'build.importMode', to: 'dictionary.importMode' },
    ]);
  });

  it('turns the code directories outside the project into rules', () => {
    const { content, movedKeys } = migrateIntlayerConfig(
      `export default {
  system: {
    codeDir: ['.', '../../packages/ds/src', '@my-org/ui', 'my-icons', 'node_modules/x/dist'],
    excludedPath: ['**/node_modules/**', '**/*.stories.*'],
  },
  content: { format: 'next-intl' },
};
`,
      'ts',
      { installedPackages: ['my-icons'] }
    );

    // `excludedPath` applied to the whole project: every rule keeps it
    expect(content).toBe(`export default {
  content: [{
    format: 'next-intl',
    exclude: ['**/node_modules/**', '**/*.stories.*'],
  }, {
    code: '../../packages/ds/src/**',
    exclude: ['**/node_modules/**', '**/*.stories.*'],
  }, {
    code: '@my-org/ui/**',
    exclude: ['**/node_modules/**', '**/*.stories.*'],
  }, {
    code: 'my-icons/**',
    exclude: ['**/node_modules/**', '**/*.stories.*'],
  }, {
    code: 'node_modules/x/dist/**',
    exclude: ['**/node_modules/**', '**/*.stories.*'],
  }],
};
`);
    expect(movedKeys).toEqual([
      { from: 'system.codeDir', to: 'content: rules with `code`' },
      { from: 'system.excludedPath', to: 'content: `exclude` of the rules' },
    ]);
  });

  it('adds a rule for the rest of the project to keep its exclusions', () => {
    const { content } = migrateIntlayerConfig(
      `export default {
  system: { excludedPath: ['generated'] },
  content: { code: 'src/**', content: './{{fileName}}.content.json' },
};
`,
      'ts'
    );

    expect(content).toBe(`export default {
  content: [{
    code: 'src/**',
    content: './{{fileName}}.content.json',
    exclude: ['generated'],
  }, {
    exclude: ['generated'],
  }],
};
`);
  });

  it('keeps the code paths a non-literal content cannot receive', () => {
    const { content, skippedKeys } = migrateIntlayerConfig(
      `export default {
  system: { codeDir: ['../ds'], excludedPath: ['dist'] },
  content: getRules(),
};
`,
      'ts'
    );

    expect(content).toContain("codeDir: ['../ds']");
    expect(skippedKeys.map(({ path }) => path)).toEqual([
      'content',
      'system.codeDir',
      'system.excludedPath',
    ]);
  });

  it('keeps the other build options and an existing system value', () => {
    const { content, skippedKeys } = migrateIntlayerConfig(
      `export default {
  system: { excludedPath: [] },
  build: { minify: true, excludedPath: ['**/node_modules/**'] },
};
`,
      'ts'
    );

    expect(content).toContain('minify: true');
    expect(content).toContain("excludedPath: ['**/node_modules/**']");
    expect(skippedKeys).toEqual([
      {
        path: 'build.excludedPath',
        reason: '`system.excludedPath` is already set',
      },
    ]);
  });

  it('drops the v9 system folders left at their defaults', () => {
    const { content, movedKeys } = migrateIntlayerConfig(
      `export default {
  system: {
    dictionariesDir: '.intlayer/dictionary',
    cacheDir: './.intlayer/cache/',
  },
};
`,
      'ts'
    );

    expect(content).toBe(`export default {};
`);
    expect(movedKeys).toEqual([
      { from: 'system.dictionariesDir', to: 'system.dir' },
      { from: 'system.cacheDir', to: 'system.dir' },
    ]);
  });

  it('turns v9 system folders sharing a parent into system.dir', () => {
    const { content } = migrateIntlayerConfig(
      `export default {
  system: {
    outputFormat: ['esm'],
    mainDir: 'build/intlayer/main',
    typesDir: 'build/intlayer/types',
  },
};
`,
      'ts'
    );

    expect(content).toBe(`export default {
  system: {
    outputFormat: ['esm'],
    dir: 'build/intlayer',
  },
};
`);
  });

  it('reports v9 system folders it cannot turn into system.dir', () => {
    const source = `export default {
  system: {
    mainDir: 'build/main',
    cacheDir: '/tmp/intlayer-cache',
  },
};
`;
    const { content, skippedKeys } = migrateIntlayerConfig(source, 'ts');

    expect(content).toBe(source);
    expect(skippedKeys.map(({ path }) => path)).toEqual([
      'system.mainDir',
      'system.cacheDir',
    ]);
  });

  it('leaves a v10 configuration untouched', () => {
    const v10Config = `export default {
  auth: { clientId: process.env.INTLAYER_CLIENT_ID },
  editor: { enabled: true },
};
`;

    expect(migrateIntlayerConfig(v10Config, 'ts')).toEqual({
      content: v10Config,
      movedKeys: [],
      skippedKeys: [],
      notes: [],
      removedPackages: [],
    });
  });
});
