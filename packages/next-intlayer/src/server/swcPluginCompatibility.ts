import { compareVersions } from '@intlayer/config/utils';

/**
 * Oldest Next.js release whose bundled SWC can load an `@intlayer/swc` Wasm
 * plugin. Not every later release can: see {@link SWC_PLUGIN_BUILDS}.
 */
export const MINIMUM_SWC_PLUGIN_NEXT_VERSION = '14.2.0';

/** Human-readable form of the ranges covered by {@link SWC_PLUGIN_BUILDS}. */
export const SUPPORTED_SWC_PLUGIN_NEXT_VERSIONS = '14.2.x, or 15.2.0 and later';

/** A Wasm binary of `@intlayer/swc` and the Next.js releases it serves. */
type SwcPluginBuild = {
  /** Oldest Next.js release whose SWC schema this build speaks. */
  minimumNextVersion: string;
  /** First Next.js release the build no longer loads on, if there is one. */
  belowNextVersion?: string;
  /** Module specifier resolving to the build's `.wasm` file. */
  specifier: string;
};

/**
 * Builds shipped by `@intlayer/swc`, newest schema first.
 *
 * A Wasm plugin only loads in a host that speaks its `swc_ecma_ast` schema.
 * Each range was verified by driving `transform` on the shipped `@next/swc`
 * binaries with the plugin attached. Hosts outside every range (13.x, 14.0,
 * 14.1, 15.0, 15.1) load none of them. Up to 16.0 the plugin ABI is rkyv, from
 * 16.1 it is CBOR.
 *
 * `@intlayer/swc` itself is always the newest. When a later Next.js breaks the
 * schema again, move the current entry to a `@intlayer/swc/next-<floor>`
 * specifier (and a `builds/next-<floor>/` crate) and add the new floor on top.
 * Keep in sync with the `swc_core` pins in `packages/@intlayer/swc/Cargo.toml`
 * and `packages/@intlayer/swc/builds/<name>/Cargo.toml`.
 */
const SWC_PLUGIN_BUILDS: readonly SwcPluginBuild[] = [
  { minimumNextVersion: '16.4.0', specifier: '@intlayer/swc' },
  {
    minimumNextVersion: '16.1.0',
    belowNextVersion: '16.4.0',
    specifier: '@intlayer/swc/next-16.1',
  },
  {
    minimumNextVersion: '15.2.0',
    belowNextVersion: '16.1.0',
    specifier: '@intlayer/swc/next-15.2',
  },
  {
    minimumNextVersion: MINIMUM_SWC_PLUGIN_NEXT_VERSION,
    belowNextVersion: '14.3.0',
    specifier: '@intlayer/swc/next-14.2',
  },
];

/**
 * Picks the `@intlayer/swc` binary matching the SWC schema of `nextVersion`.
 *
 * @param nextVersion - Version string read from the project's `next/package.json`.
 * @returns The module specifier of the build covering `nextVersion`, or
 * `undefined` when no build loads on it.
 *
 * @example
 * ```ts
 * getSwcPluginPackageSpecifier('16.4.6'); // '@intlayer/swc'
 * getSwcPluginPackageSpecifier('14.2.35'); // '@intlayer/swc/next-14.2'
 * getSwcPluginPackageSpecifier('15.1.12'); // undefined
 * ```
 */
export const getSwcPluginPackageSpecifier = (
  nextVersion: string
): string | undefined =>
  SWC_PLUGIN_BUILDS.find(
    ({ minimumNextVersion, belowNextVersion }) =>
      compareVersions(nextVersion, '≥', minimumNextVersion) &&
      (!belowNextVersion || compareVersions(nextVersion, '<', belowNextVersion))
  )?.specifier;

/**
 * Whether `nextVersion` bundles an SWC able to load an `@intlayer/swc` Wasm
 * plugin.
 *
 * Pre-releases of a supported version (`15.2.0-canary.4`, `16.3.0-preview.5`)
 * count as supported: they track the release they lead to, and opting into a
 * canary already means opting into its churn.
 *
 * @param nextVersion - Version string read from the project's `next/package.json`.
 * @returns `true` when the plugin can be registered in `experimental.swcPlugins`.
 *
 * @example
 * ```ts
 * getIsSwcPluginSupported('16.3.0'); // true
 * getIsSwcPluginSupported('15.1.12'); // false
 * ```
 */
export const getIsSwcPluginSupported = (nextVersion: string): boolean =>
  getSwcPluginPackageSpecifier(nextVersion) !== undefined;
