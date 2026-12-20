import type { Builder } from '@angular-devkit/architect';
import type { ApplicationBuilderOptions } from '@angular/build';
import { getBuilderOptions, loadAngularBuild, runAfter } from './angularBuild';
import {
  createCodePlugins,
  type IntlayerBuilderOptions,
} from './esbuildPlugins';

const { angularBuild, architect } = loadAngularBuild();

/**
 * `angular-intlayer:application`: Angular's `@angular/build:application`
 * builder with the Intlayer esbuild plugin and the `plugins` option.
 */
const applicationBuilder: Builder = architect.createBuilder<
  ApplicationBuilderOptions & IntlayerBuilderOptions
>((receivedOptions, context) =>
  runAfter(
    async () => {
      const options = await getBuilderOptions(receivedOptions, context);
      const { plugins, ...angularOptions } = options;
      const codePlugins = await createCodePlugins({
        entries: plugins,
        workspaceRoot: context.workspaceRoot,
        builderOptions: options,
        target: context.target,
        watch: options.watch === true,
      });

      return { angularOptions, codePlugins };
    },
    ({ angularOptions, codePlugins }) =>
      angularBuild.buildApplication(angularOptions, context, { codePlugins })
  )
);

export default applicationBuilder;
