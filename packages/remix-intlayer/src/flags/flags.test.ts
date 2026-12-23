import { describe, expect, it, vi } from 'bun:test';
import type { FlagKey } from '@intlayer/types/module_augmentation';
import { createRouter } from 'remix/router';
import { intlayer } from '../middleware';
import { useFlag, useFlags } from './useFlag';

vi.mock('@intlayer/engine/build', () => ({
  prepareIntlayerServer: vi.fn(() => () => undefined),
}));

vi.mock('@intlayer/entry', () => ({ getDictionaries: () => ({}) }));

// Values written in the bundle at build time
vi.mock('@intlayer/entry/flags', () => ({
  getFlags: () => ({ layout: 'list', beta: false }),
  getFlagDefinitions: () => ({
    layout: {
      rules: [{ kind: 'target', when: { locales: ['fr'] }, value: 'grid' }],
    },
  }),
}));

/** Flag keys of the mocked build: the registry of the package is empty. */
const layoutKey = 'layout' as FlagKey;

const createTestRouter = () => {
  const router = createRouter({
    middleware: [intlayer({ isDevServer: false })],
  });

  router.get('/*', () => Response.json(useFlags()));

  return router;
};

describe('useFlag', () => {
  it('reads the value of the request visitor', async () => {
    const router = createRouter({
      middleware: [intlayer({ isDevServer: false })],
    });

    router.get('/*', () => new Response(String(useFlag(layoutKey))));

    expect(await (await router.fetch('https://example.com/page')).text()).toBe(
      'list'
    );
    expect(
      await (await router.fetch('https://example.com/fr/page')).text()
    ).toBe('grid');
  });

  it('applies the values forced in the query string', async () => {
    const response = await createTestRouter().fetch(
      'https://example.com/page?intlayer_force=layout:grid,beta:true'
    );

    expect(await response.json()).toEqual({ layout: 'grid', beta: true });
  });

  it('is scoped to each request', async () => {
    const router = createTestRouter();
    const [forced, plain] = await Promise.all([
      router.fetch('https://example.com/page?intlayer_force=beta:true'),
      router.fetch('https://example.com/page'),
    ]);

    expect(await forced.json()).toEqual({ layout: 'list', beta: true });
    expect(await plain.json()).toEqual({ layout: 'list', beta: false });
  });
});
