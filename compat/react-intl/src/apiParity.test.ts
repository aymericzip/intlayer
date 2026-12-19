// @vitest-environment node
import { describe, expect, it } from 'bun:test';
import {
  getExportDifferences,
  getMemberDifferences,
  getMemberNames,
  getResolvedGaps,
  type KnownGaps,
} from '@utils/compat-api-parity';
import * as upstream from 'react-intl';
import * as upstreamServer from 'react-intl/server';
import * as compat from './index';
import * as compatServer from './server';

/** `react-intl` exports the compat does not match yet, and why. */
const KNOWN_GAPS: KnownGaps = {};

/** Instance members the compat does not match yet, and why. */
const INSTANCE_KNOWN_GAPS: KnownGaps = {};

describe('react-intl compat API parity', () => {
  it('exposes every react-intl export', () => {
    expect(getExportDifferences(upstream, compat, KNOWN_GAPS)).toEqual([]);
  });

  it('gives createIntl() every upstream IntlShape member', () => {
    expect(
      getMemberDifferences(
        upstream.createIntl({ locale: 'en', messages: {} }),
        compat.createIntl({ locale: 'en', messages: {} }) as object,
        INSTANCE_KNOWN_GAPS
      )
    ).toEqual([]);
  });

  it('exposes every react-intl/server export', () => {
    expect(getExportDifferences(upstreamServer, compatServer, {})).toEqual([]);
  });

  it('keeps no stale known gap', () => {
    expect([
      ...getResolvedGaps(upstream, compat, KNOWN_GAPS),
      ...getResolvedGaps(
        upstream.createIntl({ locale: 'en', messages: {} }),
        compat.createIntl({ locale: 'en', messages: {} }) as object,
        INSTANCE_KNOWN_GAPS,
        getMemberNames
      ),
    ]).toEqual([]);
  });
});
