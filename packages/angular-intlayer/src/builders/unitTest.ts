import type { Builder } from '@angular-devkit/architect';
import type { UnitTestBuilderOptions } from '@angular/build';
import {
  CUSTOM_ESBUILD_APPLICATION_BUILDER,
  getBuilderOptions,
  getBuildTargetPluginEntries,
  INTLAYER_APPLICATION_BUILDER,
  loadAngularBuild,
  presentPluginBuildTargetsAsAngular,
  runAfter,
} from './angularBuild';
import { createCodePlugins } from './esbuildPlugins';

const { angularBuild, architect } = loadAngularBuild();

/** Values of the `CI` variable that do not mean a CI run. */
const FALSY_ENVIRONMENT_VALUES = new Set(['', '0', 'false']);

/**
 * Angular's default for the unit-test `watch` option: watch in an interactive
 * terminal, outside CI.
 */
const isInteractiveTerminal = (): boolean => {
  const continuousIntegration = process.env.CI;
  const isContinuousIntegration =
    continuousIntegration !== undefined &&
    !FALSY_ENVIRONMENT_VALUES.has(continuousIntegration.toLowerCase());

  return Boolean(process.stdout.isTTY) && !isContinuousIntegration;
};

/**
 * `angular-intlayer:unit-test`: Angular's `@angular/build:unit-test` builder
 * with the Intlayer esbuild plugin and the `plugins` of its build target, so
 * tests read the compiled content declarations. The build target can use the
 * Intlayer or the custom-esbuild application builder.
 */
const unitTestBuilder: Builder =
  architect.createBuilder<UnitTestBuilderOptions>(
    (receivedOptions, context) => {
      if (typeof angularBuild.executeUnitTestBuilder !== 'function') {
        throw new Error(
          "'angular-intlayer:unit-test' needs '@angular/build' 21 or later."
        );
      }

      return runAfter(
        async () => {
          const options = await getBuilderOptions(receivedOptions, context);
          // Angular's default: the project's build target, development configuration.
          const buildTarget = architect.targetFromTargetString(
            options.buildTarget ?? '::development',
            context.target?.project,
            'build'
          );
          const entries = await getBuildTargetPluginEntries(
            context,
            buildTarget
          );

          // Tests may build through a custom-esbuild target: its `plugins`
          // option is read above, as for the Intlayer builder.
          presentPluginBuildTargetsAsAngular(context, [
            INTLAYER_APPLICATION_BUILDER,
            CUSTOM_ESBUILD_APPLICATION_BUILDER,
          ]);

          const codePlugins = await createCodePlugins({
            entries,
            workspaceRoot: context.workspaceRoot,
            builderOptions: options,
            target: context.target,
            watch: options.watch ?? isInteractiveTerminal(),
          });

          return { options, codePlugins };
        },
        ({ options, codePlugins }) =>
          angularBuild.executeUnitTestBuilder(options, context, { codePlugins })
      );
    }
  );

export default unitTestBuilder;
