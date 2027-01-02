import type { IntlayerConfig } from '@intlayer/types/config';

/**
 * Converts a camelCase node-type string to SCREAMING_SNAKE_CASE so that
 * the generated env-var name matches what the plugin source files check.
 *
 * @example
 * toScreamingSnakeCase('reactNode')  // 'REACT_NODE'
 * toScreamingSnakeCase('markdown')   // 'MARKDOWN'
 */
const toScreamingSnakeCase = (str: string): string =>
  str
    .replace(/([A-Z])/g, '_$1')
    .toUpperCase()
    .replace(/^_/, ''); // strip any leading underscore

/**
 * Converts a list of unused NodeType keys into env-var definitions.
 * Set to `"false"` so bundlers can eliminate the corresponding plugin code.
 *
 * @example
 * formatNodeTypeToEnvVar(['enumeration'])
 * // { 'INTLAYER_NODE_TYPE_ENUMERATION': '"false"' }
 *
 * formatNodeTypeToEnvVar(['reactNode'], (k) => `process.env.${k}`, (v) => `"${v}"`)
 * // { 'process.env.INTLAYER_NODE_TYPE_REACT_NODE': '"false"' }
 */
export const formatNodeTypeToEnvVar = (
  nodeTypes: string[],
  wrapKey = (key: string) => key,
  wrapValue = (value: string) => value
): Record<string, string> =>
  nodeTypes.reduce(
    (acc, nodeType) => {
      acc[wrapKey(`INTLAYER_NODE_TYPE_${toScreamingSnakeCase(nodeType)}`)] =
        wrapValue('false');
      return acc;
    },
    {} as Record<string, string>
  );

/**
 * Returns the env-var definition disabling the dictionary-selector resolution
 * path (collections, variants) when no built dictionary declares
 * a qualifier. Set to `"false"` so bundlers can dead-code-eliminate the
 * selector branch in `getIntlayer` / `useIntlayer`.
 *
 * Emits nothing when selectors are used, leaving the runtime default in place.
 *
 * @example
 * formatDictionarySelectorEnvVar(false)
 * // { INTLAYER_DICTIONARY_SELECTOR: '"false"' }
 *
 * formatDictionarySelectorEnvVar(true)
 * // {}
 *
 * formatDictionarySelectorEnvVar(false, (k) => `process.env.${k}`, (v) => `"${v}"`)
 * // { 'process.env.INTLAYER_DICTIONARY_SELECTOR': '"false"' }
 */
export const formatDictionarySelectorEnvVar = (
  hasDictionarySelector: boolean,
  wrapKey = (key: string) => key,
  wrapValue = (value: string) => value
): Record<string, string> =>
  hasDictionarySelector
    ? {}
    : { [wrapKey('INTLAYER_DICTIONARY_SELECTOR')]: wrapValue('false') };

/**
 * Returns the env-var definition selecting the local `nest()` resolver, which
 * reads the nest targets the optimizer attached to each dictionary instead of
 * looking them up in the global registry.
 *
 * Emit it only when the optimize transform actually runs, since it is that
 * transform which injects the attachment. Setting it to `"true"` lets bundlers
 * dead-code-eliminate the registry-based resolver, and with it the
 * `@intlayer/entry` import — which is what allows the dictionaries
 * entry to be emptied while nesting keeps working.
 *
 * @example
 * formatOptimizedNestingEnvVar(true)
 * // { INTLAYER_OPTIMIZED_NESTING: '"true"' }
 *
 * formatOptimizedNestingEnvVar(false)
 * // {}
 *
 * formatOptimizedNestingEnvVar(true, (k) => `process.env.${k}`, (v) => `"${v}"`)
 * // { 'process.env.INTLAYER_OPTIMIZED_NESTING': '"true"' }
 */
export const formatOptimizedNestingEnvVar = (
  isOptimized: boolean,
  wrapKey = (key: string) => key,
  wrapValue = (value: string) => value
): Record<string, string> =>
  isOptimized
    ? { [wrapKey('INTLAYER_OPTIMIZED_NESTING')]: wrapValue('true') }
    : {};

/**
 * Returns env-var definitions for the full Intlayer config to be injected at
 * build time. Allows bundlers to dead-code-eliminate unused routing modes,
 * rewrite logic, storage mechanisms, and editor code.
 *
 * @example
 * getConfigEnvVars(config)
 * // { INTLAYER_ROUTING_MODE: '"prefix-no-default"', INTLAYER_ROUTING_REWRITE_RULES: '"false"', ... }
 *
 * getConfigEnvVars(config, true)
 * // { 'process.env.INTLAYER_ROUTING_MODE': '"prefix-no-default"', ... }
 */
export const getConfigEnvVars = (
  config: IntlayerConfig,
  wrapKey = (key: string) => key,
  wrapValue = (value: string) => value
): Record<string, string> => {
  const { routing, editor, liveContent, auth, analytics, experiments } = config;

  const envVars: Record<string, string> = {
    [wrapKey('INTLAYER_ROUTING_MODE')]: wrapValue(routing.mode),
  };

  // Only the two explicit states are emitted. An absent variable means the
  // option was left unset, which `resolveProxyMode` reads as auto mode — it
  // then defers to the configuration value available at runtime.
  if (routing.enableProxy === false) {
    envVars[wrapKey('INTLAYER_ROUTING_ENABLE_PROXY')] = wrapValue('false');
  } else if (routing.enableProxy === true) {
    envVars[wrapKey('INTLAYER_ROUTING_ENABLE_PROXY')] = wrapValue('true');
  }

  // Both states are emitted: a bundler cannot fold the test of an absent
  // variable, and would read `process.env` at runtime, which is slow in Node.js
  const { rewrite, domains, basePath } = routing;

  for (const [name, isUsed] of Object.entries({
    REWRITE_RULES: Boolean(rewrite),
    DOMAINS: Object.keys(domains ?? {}).length > 0,
    // `'/'` is the root: it adds nothing to the URLs either
    BASE_PATH: Boolean(basePath) && basePath !== '/',
  })) {
    envVars[wrapKey(`INTLAYER_ROUTING_${name}`)] = wrapValue(
      isUsed ? 'true' : 'false'
    );
  }

  const { cookies, localStorage, sessionStorage, headers } = routing.storage;

  for (const [name, entries] of Object.entries({
    COOKIES: cookies,
    LOCALSTORAGE: localStorage,
    SESSIONSTORAGE: sessionStorage,
    HEADERS: headers,
  })) {
    envVars[wrapKey(`INTLAYER_ROUTING_STORAGE_${name}`)] = wrapValue(
      entries?.length ? 'true' : 'false'
    );
  }

  if (editor?.enabled === false) {
    envVars[wrapKey('INTLAYER_EDITOR_ENABLED')] = wrapValue('false');
  }

  // Drops the live sync overlay and its connection from the bundle
  if (!liveContent?.enabled) {
    envVars[wrapKey('INTLAYER_LIVE_SYNC')] = wrapValue('false');
  }

  const experimentDeclarations = Object.values(experiments ?? {});

  // Drops the per-visitor evaluation (rules, visitor id) from the bundle
  if (!experimentDeclarations.some((experiment) => experiment.rules?.length)) {
    envVars[wrapKey('INTLAYER_FLAG_RULES')] = wrapValue('false');
  }

  // Drops the flag lookup from every dictionary read
  if (
    !experimentDeclarations.some(
      (experiment) =>
        experiment.dictionaries?.length || experiment.database?.length
    )
  ) {
    envVars[wrapKey('INTLAYER_FLAG_CONTENT')] = wrapValue('false');
  }

  // Analytics is opt-out: `analytics.enabled` defaults to `true` and is
  // resolved to `false` when the optional `@intlayer/analytics` package is not
  // installed. It also requires a project key (`auth.clientId`) for
  // attribution. Otherwise, disable it so bundlers dead-code-eliminate the
  // whole `@intlayer/analytics` integration (providers + node plugins).
  if (analytics?.enabled !== true || !auth?.clientId) {
    envVars[wrapKey('INTLAYER_ANALYTICS_ENABLED')] = wrapValue('false');
  }

  // Drops the reader of the device traits from the analytics chunk
  if (!analytics?.deviceSignature) {
    envVars[wrapKey('INTLAYER_DEVICE_SIGNATURE')] = wrapValue('false');
  }

  // Drops the cookie of the visits shared between subdomains
  if (!analytics?.crossDomain) {
    envVars[wrapKey('INTLAYER_CROSS_DOMAIN')] = wrapValue('false');
  }

  return envVars;
};
