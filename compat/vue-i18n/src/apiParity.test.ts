// @vitest-environment node
import { describe, expect, it } from 'bun:test';
import {
  getExportDifferences,
  getMemberDifferences,
  getMemberNames,
  getResolvedGaps,
  type KnownGaps,
} from '@utils/compat-api-parity';
import * as upstream from 'vue-i18n';
import * as compat from './index';

/** `vue-i18n` exports the compat does not match yet, and why. */
const KNOWN_GAPS: KnownGaps = {};

/** Instance members the compat does not match yet, and why. */
const INSTANCE_0_KNOWN_GAPS: KnownGaps = {};

/** Instance members the compat does not match yet, and why. */
const INSTANCE_1_KNOWN_GAPS: KnownGaps = {};

describe('vue-i18n compat API parity', () => {
  it('exposes every vue-i18n export', () => {
    expect(getExportDifferences(upstream, compat, KNOWN_GAPS)).toEqual([]);
  });

  it('gives createI18n() every upstream I18n member', () => {
    expect(
      getMemberDifferences(
        upstream.createI18n({ legacy: false, locale: 'en' }),
        compat.createI18n({ legacy: false, locale: 'en' }) as object,
        INSTANCE_0_KNOWN_GAPS
      )
    ).toEqual([]);
  });

  it('gives the global composer every upstream Composer member', () => {
    expect(
      getMemberDifferences(
        upstream.createI18n({ legacy: false, locale: 'en' }).global,
        compat.createI18n({ legacy: false, locale: 'en' }).global as object,
        INSTANCE_1_KNOWN_GAPS
      )
    ).toEqual([]);
  });

  it('keeps no stale known gap', () => {
    expect([
      ...getResolvedGaps(upstream, compat, KNOWN_GAPS),
      ...getResolvedGaps(
        upstream.createI18n({ legacy: false, locale: 'en' }),
        compat.createI18n({ legacy: false, locale: 'en' }) as object,
        INSTANCE_0_KNOWN_GAPS,
        getMemberNames
      ),
      ...getResolvedGaps(
        upstream.createI18n({ legacy: false, locale: 'en' }).global,
        compat.createI18n({ legacy: false, locale: 'en' }).global as object,
        INSTANCE_1_KNOWN_GAPS,
        getMemberNames
      ),
    ]).toEqual([]);
  });
});
