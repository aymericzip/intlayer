import { afterEach, beforeEach, describe, expect, it, vi } from 'bun:test';

const mockConfig = vi.hoisted(() => ({
  liveContent: { enabled: true, url: 'http://localhost:4000' },
  internationalization: { defaultLocale: 'en', locales: ['en', 'fr'] },
}));

vi.mock('@intlayer/config/built', () => ({
  ...mockConfig,
  default: mockConfig,
}));

import {
  resetLiveStore,
  resolveLiveDictionary,
  readForRender,
  seedLiveTransfer,
} from '@intlayer/core/live';
import { getLiveTransferCollector } from '../client/liveTransferStorage';
import { handleLiveContent } from './index';

const bundledHome = { key: 'home', revision: 'build', content: 'Bundled' };

type PageOptions = {
  transformPageChunk?: (input: { html: string; done: boolean }) => string;
};

/** Renders as SvelteKit does: the components, then the page chunk. */
const resolvePage = async (_event: object, options?: PageOptions) => {
  await Promise.resolve();
  const title = readForRender(
    () => resolveLiveDictionary(bundledHome, 'fr').content,
    0,
    getLiveTransferCollector()?.resolveDictionary
  );
  const html = `<head></head><h1>${title}</h1>`;

  return new Response(
    options?.transformPageChunk?.({ html, done: true }) ?? html
  );
};

beforeEach(() => {
  resetLiveStore();
  vi.stubGlobal('window', undefined);
  vi.stubGlobal(
    'fetch',
    vi.fn(async () => ({ ok: false, status: 503, headers: new Headers() }))
  );
  seedLiveTransfer({
    dictionaries: [
      { key: 'home', locale: 'fr', revision: 'cms-1', content: 'Live' },
    ],
  });
});

afterEach(() => {
  mockConfig.liveContent.enabled = true;
  vi.unstubAllGlobals();
});

describe('handleLiveContent', () => {
  it('renders the live content and sends it in the head', async () => {
    const response = await handleLiveContent({
      event: {},
      resolve: resolvePage,
    });
    const html = await response.text();

    expect(html).toContain('<h1>Live</h1>');
    expect(html).toMatch(/__intlayer_live__".*"revision":"cms-1".*<\/head>/);
    expect(getLiveTransferCollector()).toBeUndefined();
  });

  it('leaves the page alone when Live Content is off', async () => {
    mockConfig.liveContent.enabled = false;
    const response = await handleLiveContent({
      event: {},
      resolve: resolvePage,
    });

    expect(await response.text()).toBe('<head></head><h1>Bundled</h1>');
  });
});
