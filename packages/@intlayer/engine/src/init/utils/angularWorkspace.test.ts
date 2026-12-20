import { describe, expect, it } from 'bun:test';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import {
  addAngularBuildPlugin,
  getAngularPluginEntries,
  getCustomEsbuildOnlyOptions,
  hasAngularIntlayerBuilders,
  NGX_TRANSLATE_ESBUILD_PLUGIN,
  registersAngularPlugin,
  setAngularIntlayerBuilders,
} from './angularWorkspace';

const angularWorkspace = `{
  "projects": {
    "app": {
      "architect": {
        "build": {
          "builder": "@angular/build:application",
          "options": {
            "browser": "src/main.ts",
            "styles": ["src/styles.css"]
          }
        },
        "serve": {
          "builder": "@angular/build:dev-server",
          "configurations": {
            "development": { "buildTarget": "app:build:development" }
          }
        },
        "test": { "builder": "@angular/build:unit-test" }
      }
    }
  }
}
`;

/** The workspace built with the custom-esbuild builders. */
const customEsbuildWorkspace = angularWorkspace
  .replace(
    '"@angular/build:application",\n          "options": {',
    '"@angular-builders/custom-esbuild:application",\n          "options": {\n            "plugins": ["./esbuild.plugins.ts"],'
  )
  .replace(
    '@angular/build:dev-server',
    '@angular-builders/custom-esbuild:dev-server'
  )
  .replace(
    '@angular/build:unit-test',
    '@angular-builders/custom-esbuild:unit-test'
  );

describe('setAngularIntlayerBuilders', () => {
  it('swaps the application, dev-server and unit-test builders', () => {
    const updated = setAngularIntlayerBuilders(angularWorkspace);

    expect(updated).toContain('"builder": "angular-intlayer:application"');
    expect(updated).toContain('"builder": "angular-intlayer:dev-server"');
    expect(updated).toContain('"builder": "angular-intlayer:unit-test"');
    expect(updated).toContain('"buildTarget": "app:build:development"');
  });

  it('keeps the rest of the file byte for byte', () => {
    const updated = setAngularIntlayerBuilders(angularWorkspace);

    expect(
      updated
        .replace('angular-intlayer:application', '@angular/build:application')
        .replace('angular-intlayer:dev-server', '@angular/build:dev-server')
        .replace('angular-intlayer:unit-test', '@angular/build:unit-test')
    ).toBe(angularWorkspace);
  });

  it('swaps the custom-esbuild builders and keeps their plugins', () => {
    const updated = setAngularIntlayerBuilders(customEsbuildWorkspace);

    expect(updated).not.toContain('@angular-builders/custom-esbuild');
    expect(updated).toContain('"builder": "angular-intlayer:application"');
    expect(updated).toContain('"builder": "angular-intlayer:unit-test"');
    expect(updated).toContain('"plugins": ["./esbuild.plugins.ts"]');
  });

  it('keeps the custom-esbuild build and serve targets when they use options the Intlayer builders lack', () => {
    const workspaceWithTransformer = customEsbuildWorkspace.replace(
      '"browser": "src/main.ts",',
      '"browser": "src/main.ts",\n            "indexHtmlTransformer": "./index-html.ts",'
    );

    expect(getCustomEsbuildOnlyOptions(workspaceWithTransformer)).toEqual([
      'indexHtmlTransformer',
    ]);
    expect(setAngularIntlayerBuilders(workspaceWithTransformer)).toBe(
      workspaceWithTransformer.replace(
        '"@angular-builders/custom-esbuild:unit-test"',
        '"angular-intlayer:unit-test"'
      )
    );
  });

  it('leaves Webpack and other custom builders untouched', () => {
    const webpackWorkspace = angularWorkspace
      .replace(
        '@angular/build:application',
        '@angular-builders/custom-webpack:browser'
      )
      .replace(
        '@angular/build:dev-server',
        '@angular-builders/custom-webpack:dev-server'
      )
      .replace('@angular/build:unit-test', '@angular-builders/jest:run');

    expect(setAngularIntlayerBuilders(webpackWorkspace)).toBe(webpackWorkspace);
  });
});

describe('addAngularBuildPlugin', () => {
  it('adds the plugin as the first build option', () => {
    const updated = addAngularBuildPlugin(
      setAngularIntlayerBuilders(angularWorkspace),
      NGX_TRANSLATE_ESBUILD_PLUGIN
    );

    expect(updated).toContain(`"options": {
            "plugins": ["@intlayer/ngx-translate/esbuild"],
            "browser": "src/main.ts",`);
    expect(JSON.parse(updated)).toBeTruthy();
  });

  it('adds the plugin to empty build options', () => {
    const updated = addAngularBuildPlugin(
      '{ "build": { "builder": "angular-intlayer:application", "options": {} } }',
      NGX_TRANSLATE_ESBUILD_PLUGIN
    );

    expect(JSON.parse(updated)).toEqual({
      build: {
        builder: 'angular-intlayer:application',
        options: { plugins: [NGX_TRANSLATE_ESBUILD_PLUGIN] },
      },
    });
  });

  it('leaves a target that already lists plugins', () => {
    const workspace = setAngularIntlayerBuilders(customEsbuildWorkspace);

    expect(addAngularBuildPlugin(workspace, NGX_TRANSLATE_ESBUILD_PLUGIN)).toBe(
      workspace
    );
  });

  it('does not add the plugin twice', () => {
    const updated = addAngularBuildPlugin(
      setAngularIntlayerBuilders(angularWorkspace),
      NGX_TRANSLATE_ESBUILD_PLUGIN
    );

    expect(addAngularBuildPlugin(updated, NGX_TRANSLATE_ESBUILD_PLUGIN)).toBe(
      updated
    );
  });
});

describe('getAngularPluginEntries', () => {
  it('lists the plugins of every target and configuration', () => {
    const workspace = JSON.stringify({
      projects: {
        app: {
          architect: {
            build: {
              options: { plugins: ['./esbuild.plugins.ts'] },
              configurations: {
                development: { plugins: [{ path: './dev.plugins.ts' }] },
              },
            },
            serve: {},
          },
        },
      },
    });

    expect(getAngularPluginEntries(workspace)).toEqual([
      './esbuild.plugins.ts',
      './dev.plugins.ts',
    ]);
  });
});

describe('registersAngularPlugin', () => {
  it('finds a plugin listed as is or imported by a plugin file', async () => {
    const rootDir = mkdtempSync(join(tmpdir(), 'angular-workspace-'));

    try {
      writeFileSync(
        join(rootDir, 'esbuild.plugins.ts'),
        `import { ngxTranslateEsbuildPlugin } from '${NGX_TRANSLATE_ESBUILD_PLUGIN}';`
      );
      writeFileSync(join(rootDir, 'other.plugins.ts'), 'export default [];');

      const workspaceWith = (plugins: string[]) =>
        JSON.stringify({
          projects: { app: { architect: { build: { options: { plugins } } } } },
        });

      await expect(
        registersAngularPlugin(
          rootDir,
          workspaceWith(['./esbuild.plugins.ts']),
          NGX_TRANSLATE_ESBUILD_PLUGIN
        )
      ).resolves.toBe(true);
      await expect(
        registersAngularPlugin(
          rootDir,
          workspaceWith([NGX_TRANSLATE_ESBUILD_PLUGIN]),
          NGX_TRANSLATE_ESBUILD_PLUGIN
        )
      ).resolves.toBe(true);
      await expect(
        registersAngularPlugin(
          rootDir,
          workspaceWith(['./other.plugins.ts', './missing.ts']),
          NGX_TRANSLATE_ESBUILD_PLUGIN
        )
      ).resolves.toBe(false);
    } finally {
      rmSync(rootDir, { recursive: true, force: true });
    }
  });
});

describe('hasAngularIntlayerBuilders', () => {
  it('detects a workspace already using an Intlayer builder', () => {
    expect(hasAngularIntlayerBuilders(angularWorkspace)).toBe(false);
    expect(
      hasAngularIntlayerBuilders(setAngularIntlayerBuilders(angularWorkspace))
    ).toBe(true);
  });
});
