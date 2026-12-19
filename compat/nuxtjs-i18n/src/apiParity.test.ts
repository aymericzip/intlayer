import { describe, expect, it } from 'bun:test';
import * as upstream from '@nuxtjs/i18n';
import upstreamManifest from '@nuxtjs/i18n/package.json';
// @vitest-environment node
import { getExportDifferences } from '@utils/compat-api-parity';
import compatManifest from '../package.json';
import * as compat from './index';

const ENTRY_POINTS = [
  { subpath: '.', upstreamModule: upstream, compatModule: compat },
];

describe('nuxtjs-i18n compat API parity', () => {
  it.each(ENTRY_POINTS)(
    'matches the $subpath exports',
    ({ upstreamModule, compatModule }) => {
      expect(getExportDifferences(upstreamModule, compatModule)).toEqual([]);
    }
  );

  it('covers every published upstream entry point', () => {
    expect(Object.keys(upstreamManifest.exports).sort()).toEqual(
      [...ENTRY_POINTS.map((entry) => entry.subpath), './package.json'].sort()
    );
    for (const subpath of Object.keys(upstreamManifest.exports)) {
      expect(compatManifest.exports).toHaveProperty([subpath]);
    }
  });
});
