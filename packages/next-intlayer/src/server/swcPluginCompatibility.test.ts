import { describe, expect, it } from 'bun:test';
import {
  getIsSwcPluginSupported,
  getSwcPluginPackageSpecifier,
  MINIMUM_SWC_PLUGIN_NEXT_VERSION,
} from './swcPluginCompatibility';

/**
 * The expectations below are not a restatement of the implementation: each was
 * verified by attaching the built `intlayer_swc_plugin.wasm` to the matching
 * `@next/swc` native binding and running a transform. Hosts older than the
 * floor abort the build with `failed to invoke plugin`, so a regression here
 * means broken user builds rather than a merely unoptimised bundle.
 */
describe('getIsSwcPluginSupported', () => {
  describe('hosts that cannot load any build of the plugin', () => {
    it.each([
      '13.5.11',
      '14.0.4',
      '14.1.4',
      '14.3.0',
      '14.3.0-canary.87',
      '15.0.0',
      '15.0.4',
      '15.1.12',
    ])('rejects Next.js %s', (nextVersion) => {
      expect(getIsSwcPluginSupported(nextVersion)).toBe(false);
    });
  });

  describe('hosts served by one of the builds', () => {
    it.each([
      '14.2.0',
      '14.2.35',
      '15.2.0',
      '15.5.29',
      '16.0.0',
      '16.1.0',
      '16.2.12',
      '16.3.0',
      '16.4.0',
      '16.5.0',
      '17.0.0',
    ])('accepts Next.js %s', (nextVersion) => {
      expect(getIsSwcPluginSupported(nextVersion)).toBe(true);
    });
  });

  it('accepts pre-releases of a supported version', () => {
    expect(getIsSwcPluginSupported('16.3.0-preview.5')).toBe(true);
  });

  it('rejects pre-releases of an unsupported version', () => {
    expect(getIsSwcPluginSupported('15.1.0-canary.12')).toBe(false);
  });

  it('accepts the documented floor itself', () => {
    expect(getIsSwcPluginSupported(MINIMUM_SWC_PLUGIN_NEXT_VERSION)).toBe(true);
  });
});

/**
 * Verified the same way, with every build of the plugin: each one loads on its
 * own range of hosts only.
 */
describe('getSwcPluginPackageSpecifier', () => {
  it.each(['14.2.0', '14.2.15', '14.2.35'])(
    'selects the next-14.2 binary for Next.js %s',
    (nextVersion) => {
      expect(getSwcPluginPackageSpecifier(nextVersion)).toBe(
        '@intlayer/swc/next-14.2'
      );
    }
  );

  it.each(['14.1.4', '14.3.0', '15.0.4', '15.1.12'])(
    'selects no binary for Next.js %s',
    (nextVersion) => {
      expect(getSwcPluginPackageSpecifier(nextVersion)).toBeUndefined();
    }
  );

  it.each(['15.2.0', '15.4.11', '15.5.29', '16.0.0', '16.0.10'])(
    'selects the next-15.2 binary for Next.js %s',
    (nextVersion) => {
      expect(getSwcPluginPackageSpecifier(nextVersion)).toBe(
        '@intlayer/swc/next-15.2'
      );
    }
  );

  it.each(['16.1.0', '16.1.7', '16.2.12', '16.3.0', '16.3.3'])(
    'selects the next-16.1 binary for Next.js %s',
    (nextVersion) => {
      expect(getSwcPluginPackageSpecifier(nextVersion)).toBe(
        '@intlayer/swc/next-16.1'
      );
    }
  );

  it.each(['16.4.0', '16.4.1', '16.4.6', '16.5.0', '17.0.0'])(
    'selects the current binary for Next.js %s',
    (nextVersion) => {
      expect(getSwcPluginPackageSpecifier(nextVersion)).toBe('@intlayer/swc');
    }
  );

  it('switches binary exactly at the documented boundary', () => {
    expect(getSwcPluginPackageSpecifier('16.3.99')).toBe(
      '@intlayer/swc/next-16.1'
    );
    expect(getSwcPluginPackageSpecifier('16.4.0')).toBe('@intlayer/swc');
  });
});
