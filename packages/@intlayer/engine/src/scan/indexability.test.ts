import { afterEach, describe, expect, it, vi } from 'bun:test';
import {
  checkHreflangReciprocity,
  checkIndexability,
  type PageSignals,
} from './checks';
import { detectRoutingStrategy } from './detection/detectRoutingStrategy';
import { extractRobotsDirectives } from './parseHtml';
import type { ScanEvent } from './types';

const TARGET_URL = 'https://example.com/fr';
const HREFLANGS = [
  { hreflang: 'en', href: 'https://example.com/en' },
  { hreflang: 'fr', href: TARGET_URL },
];

const getSignals = (overrides: Partial<PageSignals> = {}): PageSignals => ({
  targetUrl: TARGET_URL,
  langTag: 'fr',
  hreflangs: HREFLANGS,
  anchors: [],
  routing: detectRoutingStrategy({
    pageUrl: TARGET_URL,
    htmlLang: 'fr',
    hreflangs: HREFLANGS,
  }),
  pageLocale: 'fr',
  ...overrides,
});

const originalFetch = globalThis.fetch;

afterEach(() => {
  globalThis.fetch = originalFetch;
});

describe('checkIndexability', () => {
  const getStatus = (html: string) => {
    const events: ScanEvent[] = [];
    checkIndexability(
      getSignals({ robotsDirectives: extractRobotsDirectives(html) }),
      (event) => events.push(event)
    );
    return events[0]?.status;
  };

  it('accepts a page without directive, or with a harmless one', () => {
    expect(getStatus('<head></head>')).toBe('success');
    expect(
      getStatus('<meta name="robots" content="max-image-preview:large">')
    ).toBe('success');
  });

  it('reports noindex and none, for Googlebot too', () => {
    expect(getStatus('<meta name="robots" content="NOINDEX, nofollow">')).toBe(
      'error'
    );
    expect(getStatus('<meta content="none" name="googlebot">')).toBe('error');
  });
});

describe('url_translatedMetadata', () => {
  const getStatus = async (title: string, description: string) => {
    globalThis.fetch = vi.fn(
      async () =>
        new Response(
          `<html lang="en"><head><title>Acme</title><meta name="description" content="Buy shoes"><link rel="alternate" hreflang="fr" href="${TARGET_URL}"></head></html>`
        )
    ) as unknown as typeof fetch;
    const events: ScanEvent[] = [];
    await checkHreflangReciprocity(
      getSignals({ title, description }),
      { userAgent: 'test', timeoutMs: 1000 },
      (event) => events.push(event)
    );
    return events.find(({ type }) => type.startsWith('url_translatedMetadata'))
      ?.status;
  };

  it('reports metadata left in another language', async () => {
    expect(await getStatus('Acme', 'Buy shoes')).toBe('warning');
  });

  it('accepts a shared brand title with a translated description', async () => {
    expect(await getStatus('Acme', 'Achetez des chaussures')).toBe('success');
  });

  it('is skipped without a description to compare', async () => {
    expect(await getStatus('Acme', '')).toBeUndefined();
  });
});
