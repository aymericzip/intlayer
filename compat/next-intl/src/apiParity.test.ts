// @vitest-environment node
import { describe, expect, it } from 'bun:test';
import {
  getExportDifferences,
  getResolvedGaps,
  type KnownGaps,
} from '@utils/compat-api-parity';
import * as upstreamRoot from 'next-intl';
import * as upstreamConfig from 'next-intl/config';
import * as upstreamExtractor from 'next-intl/extractor';
import * as upstreamRouting from 'next-intl/routing';
import * as upstreamServer from 'next-intl/server';
import * as compatConfig from './config';
import * as compatRoot from './index';
import * as compatRouting from './routing';
import * as compatServer from './server/index';

/** next-intl's extraction tooling, replaced by intlayer's build pipeline. */
const EXTRACTOR_GAP =
  "Build tooling of next-intl's message extraction; intlayer extracts and syncs messages at build time (compiler, syncJSON), so the compat plugin never loads it.";

/**
 * Each next-intl entry point, its compat module, and the known gaps.
 * `/navigation` and `/middleware` import `next/*`, which only resolves inside
 * a Next.js app, so they are compared at the type level. `/plugin` is the
 * compat plugin itself, covered by its own tests; `/extractor/*Loader` are
 * webpack loaders of the same tooling as `/extractor`.
 */
const ENTRY_POINTS: {
  subpath: string;
  upstreamModule: object;
  compatModule: object;
  knownGaps: KnownGaps;
}[] = [
  {
    subpath: 'next-intl',
    upstreamModule: upstreamRoot,
    compatModule: compatRoot,
    knownGaps: {},
  },
  {
    subpath: 'next-intl/server',
    upstreamModule: upstreamServer,
    compatModule: compatServer,
    knownGaps: {},
  },
  {
    subpath: 'next-intl/routing',
    upstreamModule: upstreamRouting,
    compatModule: compatRouting,
    knownGaps: {},
  },
  {
    subpath: 'next-intl/config',
    upstreamModule: upstreamConfig,
    compatModule: compatConfig,
    knownGaps: {},
  },
  {
    subpath: 'next-intl/extractor',
    upstreamModule: upstreamExtractor,
    compatModule: {},
    knownGaps: {
      defineCodec: EXTRACTOR_GAP,
      unstable_extractMessages: EXTRACTOR_GAP,
    },
  },
];

describe('next-intl compat API parity', () => {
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
