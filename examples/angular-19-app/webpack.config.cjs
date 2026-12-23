const { mergeConfig } = require('angular-intlayer/webpack');

/**
 * Monorepo only: workspace packages are symlinked with their own `@angular/*`
 * dev copies, and two `@angular/core` instances break DI (NG0203). Resolving
 * every `@angular/*` import from the app root keeps a single copy. Not needed
 * when the packages are installed from npm.
 */
const dedupeAngularPlugin = {
  apply: (compiler) =>
    new compiler.webpack.NormalModuleReplacementPlugin(
      /^@angular\//,
      (resolveData) => {
        resolveData.context = __dirname;
      }
    ).apply(compiler),
};

module.exports = mergeConfig({ plugins: [dedupeAngularPlugin] });
