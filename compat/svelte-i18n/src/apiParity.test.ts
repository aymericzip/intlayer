// @vitest-environment node
import { describe, expect, it, vi } from 'bun:test';
import { getExportDifferences } from '@utils/compat-api-parity';
import * as upstream from 'svelte-i18n';
import { writable } from 'svelte/store';
import * as compat from './index';

vi.mock('svelte-intlayer', () => {
  const store = writable({ locale: 'en' });
  return {
    intlayerStore: {
      subscribe: store.subscribe,
      setLocale: (locale: string) => store.set({ locale }),
    },
  };
});

const ENTRY_POINTS = [
  { subpath: '.', upstreamModule: upstream, compatModule: compat },
];

describe('svelte-i18n compat API parity', () => {
  it.each(ENTRY_POINTS)(
    'matches the $subpath exports',
    ({ upstreamModule, compatModule }) => {
      expect(getExportDifferences(upstreamModule, compatModule)).toEqual([]);
    }
  );
});
