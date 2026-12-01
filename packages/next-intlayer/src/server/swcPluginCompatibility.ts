import { compareVersions } from '@intlayer/config/utils';

/**
 * Oldest Next.js release whose bundled SWC can load the `@intlayer/swc` Wasm
 * plugin.
 *
 * A Wasm plugin only loads in a host that speaks its `swc_ecma_ast` schema.
 * Next.js 16.1.0 is the first release built on SWC's forward-compatible plugin
 * ABI — the AST travels as self-describing CBOR instead of rkyv, so a plugin
 * compiled against an older `swc_core` keeps loading in newer hosts. Every
 * earlier release uses the rkyv ABI, which requires an exact schema match and
 * rejects the plugin outright, failing the build with `failed to invoke
 * plugin`.
 *
 * Verified by driving `transformSync` on the shipped `@next/swc` binaries with
 * the plugin attached:
 *
 * | Next.js | swc_ecma_ast | plugin loads |
 * | ------- | ------------ | ------------ |
 * | 14.2.x  | 0.112.7      | no           |
 * | 15.5.x  | 14.0.0       | no           |
 * | 16.0.x  | 16.0.0       | no           |
 * | 16.1.x  | 19.0.0       | yes          |
 * | 16.2.x  | 20.0.1       | yes          |
 * | 16.3.x  | 25.0.0       | yes          |
 * | 16.4.x  | 79 (core)    | yes (current build only) |
 *
 * Next.js 16.4 moved to an AST schema (`swc_core` 77+) that a plugin built for
 * 16.1 - 16.3 cannot deserialize, and the reverse holds too, so `@intlayer/swc`
 * ships two binaries. See {@link SWC_PLUGIN_BUILDS}.
 *
 * Keep in sync with the `swc_core` pins in `packages/@intlayer/swc/Cargo.toml`
 * and `packages/@intlayer/swc/legacy/Cargo.toml`: each binary must stay on the
 * oldest schema of the hosts it serves, or its floor moves up with it.
 */
export const MINIMUM_SWC_PLUGIN_NEXT_VERSION = '16.1.0';

/** A Wasm binary of `@intlayer/swc` and the oldest Next.js release it serves. */
type SwcPluginBuild = {
  /** Oldest Next.js release whose SWC schema this build speaks. */
  minimumNextVersion: string;
  /** Module specifier resolving to the build's `.wasm` file. */
  specifier: string;
};

/**
 * Builds shipped by `@intlayer/swc`, newest schema first.
 *
 * `@intlayer/swc` itself is always the newest. When a later Next.js breaks the
 * schema again, move the current entry to a `@intlayer/swc/next-<floor>`
 * specifier (and a `builds/next-<floor>/` crate) and add the new floor on top.
 */
const OLDEST_SWC_PLUGIN_BUILD: SwcPluginBuild = {
  minimumNextVersion: '16.1.0',
  specifier: '@intlayer/swc/next-16.1',
};

const SWC_PLUGIN_BUILDS: readonly SwcPluginBuild[] = [
  { minimumNextVersion: '16.4.0', specifier: '@intlayer/swc' },
  OLDEST_SWC_PLUGIN_BUILD,
];

/**
 * Picks the `@intlayer/swc` binary matching the SWC schema of `nextVersion`.
 *
 * @param nextVersion - Version string read from the project's `next/package.json`.
 * @returns The module specifier of the newest build whose floor `nextVersion`
 * reaches, or the oldest build when it is below every floor.
 *
 * @example
 * ```ts
 * getSwcPluginPackageSpecifier('16.4.6'); // '@intlayer/swc'
 * getSwcPluginPackageSpecifier('16.3.3'); // '@intlayer/swc/next-16.1'
 * ```
 */
export const getSwcPluginPackageSpecifier = (nextVersion: string): string =>
  (
    SWC_PLUGIN_BUILDS.find(({ minimumNextVersion }) =>
      compareVersions(nextVersion, '≥', minimumNextVersion)
    ) ?? OLDEST_SWC_PLUGIN_BUILD
  ).specifier;

/**
 * Whether `nextVersion` bundles an SWC able to load the `@intlayer/swc` Wasm
 * plugin.
 *
 * Pre-releases of a supported version (`16.1.0-canary.4`, `16.3.0-preview.5`)
 * count as supported: they track the release they lead to, and opting into a
 * canary already means opting into its churn.
 *
 * @param nextVersion - Version string read from the project's `next/package.json`.
 * @returns `true` when the plugin can be registered in `experimental.swcPlugins`.
 *
 * @example
 * ```ts
 * getIsSwcPluginSupported('16.3.0'); // true
 * getIsSwcPluginSupported('15.5.18'); // false
 * ```
 */
export const getIsSwcPluginSupported = (nextVersion: string): boolean =>
  compareVersions(nextVersion, '≥', MINIMUM_SWC_PLUGIN_NEXT_VERSION);
