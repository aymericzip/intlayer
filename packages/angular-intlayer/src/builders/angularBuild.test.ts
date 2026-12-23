// @vitest-environment node
import { describe, expect, it } from 'bun:test';
import type { BuilderContext, Target } from '@angular-devkit/architect';
import {
  ANGULAR_APPLICATION_BUILDER,
  CUSTOM_ESBUILD_APPLICATION_BUILDER,
  INTLAYER_APPLICATION_BUILDER,
  type JsonObject,
  presentPluginBuildTargetsAsAngular,
  removeUnsetListOptions,
  runAfter,
} from './angularBuild';

type TargetDefinition = { builderName: string; options: JsonObject };

/** Builder context whose targets use the given builders and options. */
const createContext = (
  targets: Record<string, TargetDefinition>
): BuilderContext =>
  ({
    getBuilderNameForTarget: async (target: Target) =>
      targets[target.target]!.builderName,
    getTargetOptions: async (target: Target) => ({
      ...targets[target.target]!.options,
    }),
    // Fills in an unset list, as the Angular CLI does for third-party builders.
    validateOptions: async (options: JsonObject) => ({
      conditions: [],
      ...options,
    }),
  }) as unknown as BuilderContext;

const buildTarget: Target = { project: 'app', target: 'build' };
const otherTarget: Target = { project: 'app', target: 'other' };

describe('presentPluginBuildTargetsAsAngular', () => {
  it('reports the Intlayer application builder as Angular', async () => {
    const context = createContext({
      build: { builderName: INTLAYER_APPLICATION_BUILDER, options: {} },
    });

    presentPluginBuildTargetsAsAngular(context);

    await expect(context.getBuilderNameForTarget(buildTarget)).resolves.toBe(
      ANGULAR_APPLICATION_BUILDER
    );
  });

  it('drops the plugins option of Intlayer build targets only, by default', async () => {
    const context = createContext({
      build: {
        builderName: INTLAYER_APPLICATION_BUILDER,
        options: { browser: 'src/main.ts', plugins: ['./plugins.ts'] },
      },
      other: {
        builderName: CUSTOM_ESBUILD_APPLICATION_BUILDER,
        options: { plugins: ['./plugins.ts'] },
      },
    });

    presentPluginBuildTargetsAsAngular(context);

    await expect(context.getTargetOptions(buildTarget)).resolves.toEqual({
      browser: 'src/main.ts',
    });
    await expect(context.getTargetOptions(otherTarget)).resolves.toEqual({
      plugins: ['./plugins.ts'],
    });
    await expect(context.getBuilderNameForTarget(otherTarget)).resolves.toBe(
      CUSTOM_ESBUILD_APPLICATION_BUILDER
    );
  });

  it('presents the given application builders as Angular', async () => {
    const context = createContext({
      build: {
        builderName: CUSTOM_ESBUILD_APPLICATION_BUILDER,
        options: {
          browser: 'src/main.ts',
          plugins: ['./plugins.ts'],
          indexHtmlTransformer: './index-html-transformer.ts',
        },
      },
    });

    presentPluginBuildTargetsAsAngular(context, [
      INTLAYER_APPLICATION_BUILDER,
      CUSTOM_ESBUILD_APPLICATION_BUILDER,
    ]);

    await expect(context.getBuilderNameForTarget(buildTarget)).resolves.toBe(
      ANGULAR_APPLICATION_BUILDER
    );
    await expect(context.getTargetOptions(buildTarget)).resolves.toEqual({
      browser: 'src/main.ts',
    });
  });

  it('removes the lists the CLI fills in when validating', async () => {
    const context = createContext({});

    presentPluginBuildTargetsAsAngular(context);

    await expect(
      context.validateOptions({ browser: 'src/main.ts' }, 'builder')
    ).resolves.toEqual({ browser: 'src/main.ts' });
  });
});

describe('removeUnsetListOptions', () => {
  it('removes empty lists the options do not provide, at any depth', () => {
    expect<JsonObject>(
      removeUnsetListOptions<JsonObject>(
        {
          conditions: [],
          styles: ['src/styles.css'],
          security: { allowedHosts: [], autoCsp: false },
          define: {},
        },
        { styles: ['src/styles.css'] }
      )
    ).toEqual({
      styles: ['src/styles.css'],
      security: { autoCsp: false },
      define: {},
    });
  });

  it('keeps an empty list the options provide', () => {
    expect(
      removeUnsetListOptions(
        { conditions: [], security: { allowedHosts: [] } },
        { conditions: [], security: { allowedHosts: [] } }
      )
    ).toEqual({ conditions: [], security: { allowedHosts: [] } });
  });
});

describe('runAfter', () => {
  it('runs the iterable with the prepared value', async () => {
    const outputs: string[] = [];
    const iterable = runAfter(
      async () => 'prepared',
      async function* (prepared) {
        yield `${prepared}:first`;
        yield `${prepared}:second`;
      }
    );

    for await (const output of iterable) outputs.push(output);

    expect(outputs).toEqual(['prepared:first', 'prepared:second']);
  });
});
