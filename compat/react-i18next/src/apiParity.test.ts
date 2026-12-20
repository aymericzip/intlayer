// @vitest-environment node
import { describe, expect, it } from 'bun:test';
import {
  getExportDifferences,
  getResolvedGaps,
  type KnownGaps,
} from '@utils/compat-api-parity';
import * as upstream from 'react-i18next';
import * as upstreamIcuTransWithoutContext from 'react-i18next/IcuTransWithoutContext';
import * as upstreamInitReactI18next from 'react-i18next/initReactI18next';
import * as upstreamTransWithoutContext from 'react-i18next/TransWithoutContext';
import * as compatIcuTransWithoutContext from './IcuTransWithoutContext';
import * as compat from './index';
import * as compatInitReactI18next from './initReactI18next';
import * as compatTransWithoutContext from './TransWithoutContext';

/** Each react-i18next entry point, its compat module, and the known gaps. */
const ENTRY_POINTS: {
  subpath: string;
  upstreamModule: object;
  compatModule: object;
  knownGaps: KnownGaps;
}[] = [
  {
    subpath: 'react-i18next',
    upstreamModule: upstream,
    compatModule: compat,
    knownGaps: {},
  },
  {
    subpath: 'react-i18next/TransWithoutContext',
    upstreamModule: upstreamTransWithoutContext,
    compatModule: compatTransWithoutContext,
    knownGaps: {},
  },
  {
    subpath: 'react-i18next/IcuTransWithoutContext',
    upstreamModule: upstreamIcuTransWithoutContext,
    compatModule: compatIcuTransWithoutContext,
    knownGaps: {},
  },
  {
    subpath: 'react-i18next/initReactI18next',
    upstreamModule: upstreamInitReactI18next,
    compatModule: compatInitReactI18next,
    knownGaps: {},
  },
];

describe('react-i18next compat API parity', () => {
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
