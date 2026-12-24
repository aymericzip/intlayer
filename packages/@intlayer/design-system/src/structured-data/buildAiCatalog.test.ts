import { describe, expect, it } from 'bun:test';
import {
  buildAiCatalog,
  createAiCatalogResponse,
  INTLAYER_AI_CATALOG_ENTRIES,
} from './buildAiCatalog';

const params = {
  displayName: 'Intlayer Studio',
  origin: 'https://studio.intlayer.org',
  entries: INTLAYER_AI_CATALOG_ENTRIES,
};

describe('buildAiCatalog', () => {
  it('describes the publishing host', () => {
    expect(buildAiCatalog(params).host).toMatchObject({
      displayName: 'Intlayer Studio',
      identifier: 'https://studio.intlayer.org',
      logoUrl: 'https://studio.intlayer.org/logo.svg',
    });
  });

  it('advertises unique identifiers, HTTPS urls and 2 to 5 queries', () => {
    const { entries } = buildAiCatalog(params);

    expect(new Set(entries.map(({ identifier }) => identifier)).size).toBe(
      entries.length
    );

    for (const { url, representativeQueries } of entries) {
      expect(url).toStartWith('https://intlayer.org/');
      expect(representativeQueries.length).toBeGreaterThanOrEqual(2);
      expect(representativeQueries.length).toBeLessThanOrEqual(5);
    }
  });

  it('is served as plain JSON', async () => {
    const response = createAiCatalogResponse(params);

    expect(response.headers.get('Content-Type')).toStartWith(
      'application/json'
    );
    expect((await response.json()).specVersion).toBe('1.0');
  });
});
