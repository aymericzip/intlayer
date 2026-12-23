import { createRequire } from 'node:module';
import { join } from 'node:path';
import type * as Architect from '@angular-devkit/architect';
import type { BuilderContext, Target } from '@angular-devkit/architect';
import type * as AngularBuild from '@angular/build';
import type {
  EsbuildPluginEntry,
  IntlayerBuilderOptions,
} from './esbuildPlugins';

/** Angular builder the Intlayer application builder stands in for. */
export const ANGULAR_APPLICATION_BUILDER = '@angular/build:application';

/** Name `angular.json` references the Intlayer application builder by. */
export const INTLAYER_APPLICATION_BUILDER = 'angular-intlayer:application';

/**
 * `@angular-builders/custom-esbuild`'s application builder: Angular's, with
 * the same `plugins` option as the Intlayer one.
 */
export const CUSTOM_ESBUILD_APPLICATION_BUILDER =
  '@angular-builders/custom-esbuild:application';

/** Build target options Angular's application builder schema does not allow. */
const PLUGIN_BUILDER_ONLY_OPTIONS = ['plugins', 'indexHtmlTransformer'];

type AngularBuildModules = {
  angularBuild: typeof AngularBuild;
  architect: typeof Architect;
};

/**
 * Resolves the `@angular/build` of the workspace the Angular CLI runs in, so
 * the build uses the same copy (and TypeScript) as the application. Falls back
 * to this package's optional peer.
 */
const resolveAngularBuildEntry = (): string => {
  const resolvers = [
    createRequire(join(process.cwd(), 'package.json')),
    createRequire(import.meta.url),
  ];

  for (const resolver of resolvers) {
    try {
      return resolver.resolve('@angular/build');
    } catch {
      // Try the next location.
    }
  }

  throw new Error(
    "The angular-intlayer builders need '@angular/build'. Install it as a dev dependency, on the same major version as '@angular/core'."
  );
};

/**
 * Loads `@angular/build` and the `@angular-devkit/architect` copy it depends
 * on. Architect is resolved through `@angular/build` because applications do
 * not depend on it directly, so strict installs (pnpm) only expose it there.
 */
export const loadAngularBuild = (): AngularBuildModules => {
  const angularBuildEntry = resolveAngularBuildEntry();
  const angularBuildRequire = createRequire(angularBuildEntry);

  return {
    angularBuild: angularBuildRequire(angularBuildEntry) as typeof AngularBuild,
    architect: angularBuildRequire(
      '@angular-devkit/architect'
    ) as typeof Architect,
  };
};

/** Options of a builder or target, as Architect passes them. */
export type JsonObject = Awaited<
  ReturnType<BuilderContext['getTargetOptions']>
>;

/** Whether a value is a JSON object (not an array). */
const isJsonObject = (value: unknown): value is JsonObject =>
  typeof value === 'object' && value !== null && !Array.isArray(value);

/**
 * Removes the empty lists the Angular CLI fills in for every unset array
 * option of a builder outside `@angular/build`; Angular's own builders get
 * them unset. Left as is, they change Angular's defaults: `conditions: []`
 * drops the default resolution conditions, `reporters: []` silences Vitest.
 * A list `providedOptions` sets, even empty, is kept.
 */
export const removeUnsetListOptions = <Options extends JsonObject>(
  options: Options,
  providedOptions: unknown
): Options => {
  const provided = isJsonObject(providedOptions) ? providedOptions : {};

  return Object.fromEntries(
    Object.entries(options).flatMap(([key, value]) => {
      if (Array.isArray(value) && value.length === 0 && !(key in provided)) {
        return [];
      }

      return [
        [
          key,
          isJsonObject(value)
            ? removeUnsetListOptions(value, provided[key])
            : value,
        ],
      ];
    })
  ) as Options;
};

/**
 * The options of the running builder without the lists the Angular CLI filled
 * in: see {@link removeUnsetListOptions}.
 */
export const getBuilderOptions = async <Options extends object>(
  options: Options,
  context: BuilderContext
): Promise<Options> => {
  const providedOptions = context.target
    ? await context.getTargetOptions(context.target)
    : {};

  return removeUnsetListOptions(
    options as unknown as JsonObject,
    providedOptions
  ) as unknown as Options;
};

/**
 * Lets Angular's dev-server and unit-test builders run on a build target that
 * uses one of `applicationBuilders`. They see it as
 * `@angular/build:application`, so they validate its options against Angular's
 * schema and serve with Vite, and they get its options without `plugins` and
 * `indexHtmlTransformer`, options that schema does not allow. Options they
 * validate lose the lists the Angular CLI filled in, as for Angular's own
 * builders.
 */
export const presentPluginBuildTargetsAsAngular = (
  context: BuilderContext,
  applicationBuilders: readonly string[] = [INTLAYER_APPLICATION_BUILDER]
): void => {
  const getBuilderNameForTarget = context.getBuilderNameForTarget.bind(context);
  const getTargetOptions = context.getTargetOptions.bind(context);
  const validateOptions: BuilderContext['validateOptions'] =
    context.validateOptions.bind(context);

  context.getBuilderNameForTarget = async (target) => {
    const builderName = await getBuilderNameForTarget(target);

    return applicationBuilders.includes(builderName)
      ? ANGULAR_APPLICATION_BUILDER
      : builderName;
  };

  context.getTargetOptions = async (target) => {
    const targetOptions = await getTargetOptions(target);
    const builderName = await getBuilderNameForTarget(target);

    if (!applicationBuilders.includes(builderName)) return targetOptions;

    return Object.fromEntries(
      Object.entries(targetOptions).filter(
        ([option]) => !PLUGIN_BUILDER_ONLY_OPTIONS.includes(option)
      )
    ) as JsonObject;
  };

  context.validateOptions = async <Options extends JsonObject = JsonObject>(
    options: JsonObject,
    builderName: string
  ): Promise<Options> =>
    removeUnsetListOptions(
      await validateOptions<Options>(options, builderName),
      options
    );
};

/** Reads the `plugins` option of a build target. */
export const getBuildTargetPluginEntries = async (
  context: BuilderContext,
  buildTarget: Target
): Promise<EsbuildPluginEntry[] | undefined> => {
  const targetOptions = (await context.getTargetOptions(
    buildTarget
  )) as IntlayerBuilderOptions;

  return targetOptions.plugins;
};

/**
 * Runs `run` once `prepare` resolves, as one async iterable: the builders load
 * their plugins before Angular's builder starts.
 */
export const runAfter = <Prepared, Output>(
  prepare: () => Promise<Prepared>,
  run: (prepared: Prepared) => AsyncIterable<Output>
): AsyncIterable<Output> => ({
  async *[Symbol.asyncIterator]() {
    yield* run(await prepare());
  },
});
