// @vitest-environment node
import { describe, expect, it } from 'bun:test';
import * as upstream from '@ngx-translate/core';
import upstreamManifest from '@ngx-translate/core/package.json';
import { getExportDifferences } from '@utils/compat-api-parity';
import compatManifest from '../package.json';
import * as compat from './index';

const ENTRY_POINTS = [
  { subpath: '.', upstreamModule: upstream, compatModule: compat },
];

describe('ngx-translate compat API parity', () => {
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
