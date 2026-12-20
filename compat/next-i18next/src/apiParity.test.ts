// @vitest-environment node
import { describe, expect, it } from 'bun:test';
import {
  getExportDifferences,
  getResolvedGaps,
  type KnownGaps,
} from '@utils/compat-api-parity';
import * as upstream from 'next-i18next';
import * as upstreamClient from 'next-i18next/client';
import * as upstreamPages from 'next-i18next/pages';
import * as upstreamServerSideTranslations from 'next-i18next/pages/serverSideTranslations';
import * as upstreamProxy from 'next-i18next/proxy';
import * as upstreamServer from 'next-i18next/server';
import * as compatClient from './client/index';
import * as compat from './index';
import * as compatPages from './pages/index';
import * as compatServerSideTranslations from './pages/serverSideTranslations';
import * as compatProxy from './proxy/index';
import * as compatServer from './server/index';

/**
 * Each next-i18next entry point, its compat module, and the known gaps.
 * `/middleware` is the same module as `/proxy`. `/icu` and `/mf2` import
 * i18next-icu / i18next-mf2, optional upstream plugins not installed here;
 * they export the `/client` `I18nProvider`, compared at the type level.
 */
const ENTRY_POINTS: {
  subpath: string;
  upstreamModule: object;
  compatModule: object;
  knownGaps: KnownGaps;
}[] = [
  {
    subpath: 'next-i18next',
    upstreamModule: upstream,
    compatModule: compat,
    knownGaps: {},
  },
  {
    subpath: 'next-i18next/client',
    upstreamModule: upstreamClient,
    compatModule: compatClient,
    knownGaps: {},
  },
  {
    subpath: 'next-i18next/pages',
    upstreamModule: upstreamPages,
    compatModule: compatPages,
    knownGaps: {
      i18n: 'Upstream binds `null` until appWithTranslation renders; the compat instance exists from the start.',
    },
  },
  {
    subpath: 'next-i18next/pages/serverSideTranslations',
    upstreamModule: upstreamServerSideTranslations,
    compatModule: compatServerSideTranslations,
    knownGaps: {},
  },
  {
    subpath: 'next-i18next/proxy',
    upstreamModule: upstreamProxy,
    compatModule: compatProxy,
    knownGaps: {},
  },
  {
    subpath: 'next-i18next/server',
    upstreamModule: upstreamServer,
    compatModule: compatServer,
    knownGaps: {},
  },
];

describe('next-i18next compat API parity', () => {
  it.each(ENTRY_POINTS)(
    'exposes every $subpath export',
    ({ upstreamModule, compatModule, knownGaps }) => {
      expect(
        getExportDifferences(upstreamModule, compatModule, knownGaps)
      ).toEqual([]);
    }
  );

  it.each(ENTRY_POINTS)(
    'keeps no stale $subpath known gap',
    ({ upstreamModule, compatModule, knownGaps }) => {
      expect([
        ...getResolvedGaps(upstreamModule, compatModule, knownGaps),
      ]).toEqual([]);
    }
  );
});
