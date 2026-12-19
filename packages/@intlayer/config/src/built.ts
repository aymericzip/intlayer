/**
 * @intlayer/config/built is a package that only returns the configuration file as a JSON object.
 * Using an external package allow to alias it in the bundle configuration (such as webpack).
 *
 * Secrets (`auth.clientSecret`, `ai.apiKey`) are never exposed here, aliased or
 * not: read the client secret from `@intlayer/config/secrets`.
 */

import { getConfiguration } from './configFile/getConfiguration';
import {
  type BuiltConfigKey,
  type BuiltConfiguration,
  toBuiltConfiguration,
} from './utils/builtConfigKeys';

const builtConfiguration: BuiltConfiguration =
  toBuiltConfiguration(getConfiguration());

export const internationalization = builtConfiguration.internationalization;
export const dictionary = builtConfiguration.dictionary;
export const routing = builtConfiguration.routing;
export const content = builtConfiguration.content;
export const system = builtConfiguration.system;
export const auth = builtConfiguration.auth;
export const editor = builtConfiguration.editor;
export const cms = builtConfiguration.cms;
export const liveSync = builtConfiguration.liveSync;
export const analytics = builtConfiguration.analytics;
export const log = builtConfiguration.log;
export const ai = builtConfiguration.ai;
export const build = builtConfiguration.build;
export const compiler = builtConfiguration.compiler;
export const schemas = builtConfiguration.schemas;
export const plugins = builtConfiguration.plugins;

/**
 * Compile-time guard: the named exports above must cover exactly the canonical
 * {@link BuiltConfigKey} list that `generateConfigurationContent` emits into the
 * aliased `configuration.mjs`. Adding a key to `BUILT_CONFIG_KEYS` without
 * exporting it here (or vice versa) is a type error, keeping the runtime and
 * aliased build targets in lockstep.
 */
({
  internationalization,
  dictionary,
  routing,
  content,
  system,
  auth,
  editor,
  cms,
  liveSync,
  analytics,
  log,
  ai,
  build,
  compiler,
  schemas,
  plugins,
}) satisfies Record<BuiltConfigKey, unknown>;
