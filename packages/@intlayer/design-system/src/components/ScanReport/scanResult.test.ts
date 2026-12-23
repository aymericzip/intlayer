import { describe, expect, it } from 'bun:test';
import {
  applyScanEvent,
  getBundleSummary,
  getCheckIssue,
  getCheckValue,
  getHreflangs,
  isScanResult,
  toScanChecks,
} from './scanResult';
import type { ScanResult } from './types';

const URL = 'https://example.com/fr';
const EMPTY_RESULT: ScanResult = { url: URL, score: 0, checks: {} };
const HREFLANGS = [{ hreflang: 'fr', href: URL }];

describe('applyScanEvent', () => {
  it('indexes the checks without their URL and merges the site data', () => {
    const result = [
      { type: `url_htmlLang\\${URL}`, status: 'started' },
      { domainData: { title: 'Acme' }, cachedAt: '2026-12-23' },
      {
        type: `url_htmlLang\\${URL}`,
        status: 'success',
        data: { successDetails: 'fr' },
        score: 40,
      },
      { domainData: { image: 'https://example.com/og.png' } },
    ].reduce<ScanResult>(
      (current, event) =>
        applyScanEvent(current, event as Parameters<typeof applyScanEvent>[1]),
      EMPTY_RESULT
    );

    expect(result).toEqual({
      url: URL,
      score: 40,
      cachedAt: '2026-12-23',
      site: { title: 'Acme', image: 'https://example.com/og.png' },
      checks: {
        url_htmlLang: { status: 'success', data: { successDetails: 'fr' } },
      },
    });
  });
});

describe('isScanResult', () => {
  it('rejects what older versions or other pages stored', () => {
    expect(isScanResult(EMPTY_RESULT)).toBe(true);
    for (const value of [null, 'done', {}, { ...EMPTY_RESULT, checks: null }]) {
      expect(isScanResult(value)).toBe(false);
    }
  });
});

describe('getCheckValue', () => {
  it('gives a short value for a passing check only', () => {
    expect(
      getCheckValue({ status: 'success', data: { successDetails: 'fr' } })
    ).toBe('fr');
    expect(
      getCheckValue({ status: 'success', data: { successDetails: HREFLANGS } })
    ).toBe(1);
    expect(
      getCheckValue({
        status: 'success',
        data: { successDetails: 'a'.repeat(80) },
      })
    ).toBeUndefined();
    expect(
      getCheckValue({ status: 'error', data: { errorsDetails: 'missing' } })
    ).toBeUndefined();
  });
});

describe('getCheckValue of the bundle', () => {
  it('gives the unused share even when the check fails', () => {
    expect(
      getCheckValue({
        status: 'error',
        data: { errorsDetails: { unusedPercentOfLocale: '34%' } },
      })
    ).toBe('34%');
  });
});

describe('getCheckIssue', () => {
  it('gives the reason of a failure', () => {
    expect(
      getCheckIssue({
        status: 'warning',
        data: { warningsDetails: { message: 'No return link' } },
      })
    ).toBe('No return link');
    expect(getCheckIssue({ status: 'success' })).toBeUndefined();
  });
});

describe('getHreflangs', () => {
  it('reads the links whether the check passed or not', () => {
    const passing = toScanChecks({
      [`url_hreflang\\${URL}`]: {
        status: 'success',
        data: { successDetails: HREFLANGS },
      },
    });
    const failing = toScanChecks({
      [`url_hreflang\\${URL}`]: {
        status: 'error',
        data: { errorsDetails: { issues: ['x'], hreflangs: HREFLANGS } },
      },
    });

    expect(getHreflangs(passing)).toEqual(HREFLANGS);
    expect(getHreflangs(failing)).toEqual(HREFLANGS);
    expect(getHreflangs({})).toEqual([]);
  });
});

describe('getBundleSummary', () => {
  it('is absent when the bundle was not measured', () => {
    expect(getBundleSummary({})).toBeUndefined();
    expect(
      getBundleSummary({
        url_unusedBundleContent: {
          status: 'success',
          data: { successDetails: 'No locale content' },
        },
      })
    ).toBeUndefined();
  });
});
