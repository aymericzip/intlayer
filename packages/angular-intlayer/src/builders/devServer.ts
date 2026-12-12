import type { Builder } from '@angular-devkit/architect';
import type { DevServerBuilderOptions } from '@angular/build';
import {
  getBuilderOptions,
  getBuildTargetPluginEntries,
  loadAngularBuild,
  presentPluginBuildTargetsAsAngular,
  runAfter,
} from './angularBuild';
import { createCodePlugins } from './esbuildPlugins';

const { angularBuild, architect } = loadAngularBuild();

/**
 * `angular-intlayer:dev-server`: Angular's `@angular/build:dev-server`
 * builder with the Intlayer esbuild plugin and the `plugins` of its build
 * target.
 */
const devServerBuilder: Builder =
  architect.createBuilder<DevServerBuilderOptions>((receivedOptions, context) =>
    runAfter(
      async () => {
        const options = await getBuilderOptions(receivedOptions, context);
        const buildTarget = architect.targetFromTargetString(
          options.buildTarget,
          context.target?.project,
          'build'
        );
        const entries = await getBuildTargetPluginEntries(context, buildTarget);

        presentPluginBuildTargetsAsAngular(context);

        const buildPlugins = await createCodePlugins({
          entries,
          workspaceRoot: context.workspaceRoot,
          builderOptions: options,
          target: context.target,
          watch: options.watch !== false,
        });

        return { options, buildPlugins };
      },
      ({ options, buildPlugins }) =>
        angularBuild.executeDevServerBuilder(options, context, {
          buildPlugins,
        })
    )
  );

export default devServerBuilder;
