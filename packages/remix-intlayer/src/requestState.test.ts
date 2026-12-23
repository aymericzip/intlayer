import { describe, expect, it, vi } from 'bun:test';
import { getFlagContext } from '@intlayer/core/flags';
import type { QualifiedDictionaryGroup } from '@intlayer/types/dictionary';
import { createRouter } from 'remix/router';
import {
  intlayer,
  serializeLocaleCookies,
  setVariant,
  useDictionary,
} from './index';

vi.mock('@intlayer/engine/build', () => ({
  prepareIntlayerServer: vi.fn(() => () => undefined),
}));

vi.mock('@intlayer/entry', () => ({ getDictionaries: () => ({}) }));

const toneGroup = {
  key: 'tone',
  qualifierTypes: ['variant'],
  content: {
    default: { greeting: 'Good morning' },
    casual: { greeting: 'Hey' },
  },
} as const satisfies QualifiedDictionaryGroup;

const createTestRouter = (options: Parameters<typeof intlayer>[0] = {}) => {
  const router = createRouter({
    middleware: [intlayer({ isDevServer: false, ...options })],
  });

  router.get('/tone', () => new Response(useDictionary(toneGroup).greeting));
  router.get('/casual', () => {
    setVariant('casual');

    return new Response(useDictionary(toneGroup).greeting);
  });
  router.get('/explicit', () => {
    setVariant('casual');

    return new Response(
      useDictionary(toneGroup, { variant: 'default' }).greeting
    );
  });
  router.get('/flags', () => Response.json(getFlagContext()));
  router.get('/plain', () => new Response('plain'));

  return router;
};

const fetchPath = (
  router: ReturnType<typeof createTestRouter>,
  path: string,
  headers: Record<string, string> = {}
): Promise<Response> =>
  router.fetch(new Request(`http://localhost${path}`, { headers }));

describe('locale persistence', () => {
  const router = createTestRouter();

  it('stores the locale of a prefixed request', async () => {
    const response = await fetchPath(router, '/fr/plain');

    expect(response.headers.get('set-cookie')).toContain('INTLAYER_LOCALE=fr');
  });

  it('stores the detected locale of an unprefixed request', async () => {
    const response = await fetchPath(router, '/plain', {
      'accept-language': 'en',
    });

    expect(response.headers.get('set-cookie')).toContain('INTLAYER_LOCALE=en');
  });

  it('does not write a cookie that holds the locale already', async () => {
    const response = await fetchPath(router, '/fr/plain', {
      cookie: 'INTLAYER_LOCALE=fr',
    });

    expect(response.headers.get('set-cookie')).toBeNull();
    expect(response.headers.get('x-intlayer-locale')).toBe('fr');
  });

  it('serializes the locale cookies for document.cookie', () => {
    const [cookie] = serializeLocaleCookies('fr');

    expect(cookie).toStartWith('INTLAYER_LOCALE=fr');
    expect(cookie).toContain('Path=/');
  });
});

describe('ambient variant', () => {
  it('serves the default entry without a variant', async () => {
    const response = await fetchPath(createTestRouter(), '/tone');

    expect(await response.text()).toBe('Good morning');
  });

  it('applies the variant option of the middleware', async () => {
    const router = createTestRouter({ variant: 'casual' });

    expect(await (await fetchPath(router, '/tone')).text()).toBe('Hey');
  });

  it('resolves a variant function per request', async () => {
    const router = createTestRouter({
      variant: (context) =>
        context.request.headers.get('x-tone') === 'casual'
          ? 'casual'
          : undefined,
    });

    expect(
      await (await fetchPath(router, '/tone', { 'x-tone': 'casual' })).text()
    ).toBe('Hey');
    expect(await (await fetchPath(router, '/tone')).text()).toBe(
      'Good morning'
    );
  });

  it('applies setVariant for the rest of the request only', async () => {
    const router = createTestRouter();

    expect(await (await fetchPath(router, '/casual')).text()).toBe('Hey');
    expect(await (await fetchPath(router, '/tone')).text()).toBe(
      'Good morning'
    );
  });

  it('lets a call-site variant win', async () => {
    const response = await fetchPath(createTestRouter(), '/explicit');

    expect(await response.text()).toBe('Good morning');
  });

  it('does nothing outside of a request', () => {
    expect(() => setVariant('casual')).not.toThrow();
    expect(useDictionary(toneGroup).greeting).toBe('Good morning');
  });
});

describe('flag context', () => {
  const router = createTestRouter();

  it('gives getFlag the visitor of the request', async () => {
    const response = await fetchPath(
      router,
      '/fr/flags?intlayer_force=layout:grid,beta:true',
      {
        cookie: 'INTLAYER_VISITOR=visitor-1; INTLAYER_LOCALE=fr',
        'user-agent': 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0) Mobile',
        'cf-ipcountry': 'fr',
      }
    );

    expect(await response.json()).toEqual({
      visitorId: 'visitor-1',
      locale: 'fr',
      country: 'FR',
      url: '/fr/flags',
      device: 'mobile',
      forced: { layout: 'grid', beta: true },
    });
    expect(response.headers.get('set-cookie')).toBeNull();
  });

  it('creates and stores the id of a new visitor', async () => {
    const response = await fetchPath(router, '/flags', {
      'accept-language': 'en',
      cookie: 'INTLAYER_LOCALE=en',
    });
    const { visitorId } = (await response.json()) as { visitorId: string };

    expect(visitorId).toBeString();
    expect(response.headers.get('set-cookie')).toContain(
      `INTLAYER_VISITOR=${visitorId}`
    );
  });

  it('sets no visitor cookie when no flag is read', async () => {
    const response = await fetchPath(router, '/plain', {
      cookie: 'INTLAYER_LOCALE=en',
    });

    expect(response.headers.get('set-cookie')).toBeNull();
  });

  it('reads an empty context outside of a request', () => {
    expect(getFlagContext()).toEqual({});
  });
});
