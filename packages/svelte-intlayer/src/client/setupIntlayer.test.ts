import { describe, expect, it, vi } from 'bun:test';
import type { QualifiedDictionaryGroup } from '@intlayer/types/dictionary';
import { registerSvelteLoader } from '../../test/svelteLoader';

const localeRequest = vi.hoisted(() => ({
  listener: undefined as ((locale: string) => void) | undefined,
}));
const initEditorClient = vi.hoisted(() => vi.fn());
const stopEditorClient = vi.hoisted(() => vi.fn());

vi.mock('@intlayer/config/built', () => {
  const config = {
    analytics: { enabled: false },
    auth: {},
    dictionary: {},
    editor: { enabled: true },
    internationalization: { defaultLocale: 'en', locales: ['en', 'fr'] },
    routing: {
      storage: { cookies: [], localStorage: [], sessionStorage: [] },
    },
    studio: {},
  };
  return { ...config, default: config };
});
vi.mock('@intlayer/core/editor', () => ({ isEnabled: true }));
vi.mock('@intlayer/editor', () => ({
  initEditorClient: () => {
    initEditorClient();
    return {
      currentLocale: { set: () => undefined },
      onLocaleChangeRequested: (listener: (locale: string) => void) => {
        localeRequest.listener = listener;
        return () => undefined;
      },
    };
  },
  stopEditorClient,
}));
// The plugins of the binding are not under test: plain interpretation
vi.mock('../getDictionary', async () => ({
  getDictionary: (await import('@intlayer/core/interpreter')).getDictionary,
}));

registerSvelteLoader('client');

const { flushSync, mount, unmount } = await import('svelte');
const { default: SetupIntlayerHarness } =
  await import('../../test/fixtures/SetupIntlayerHarness.svelte');

const heroDictionary = {
  key: 'hero',
  qualifierTypes: ['variant'],
  content: {
    default: { title: { $t: { en: 'Generic', fr: 'Générique' } } },
    school: { title: { $t: { en: 'School', fr: 'École' } } },
  },
} as unknown as QualifiedDictionaryGroup;

/** Lets the dynamic import resolve. */
const flushPromises = () => new Promise((resolve) => setTimeout(resolve, 0));

const mountHarness = () => {
  const target = document.createElement('div');
  const harness = mount(SetupIntlayerHarness, {
    target,
    props: { dictionary: heroDictionary },
  });
  flushSync();

  return { target, harness };
};

describe('setupIntlayer', () => {
  it('stops the editor client only once it started', async () => {
    const { harness } = mountHarness();
    await unmount(harness);
    await flushPromises();

    expect(initEditorClient).not.toHaveBeenCalled();
    expect(stopEditorClient).not.toHaveBeenCalled();
  });

  it('applies the locale requested by the editor to the content', async () => {
    const { harness, target } = mountHarness();
    await flushPromises();
    expect(target.textContent).toBe('Generic');

    localeRequest.listener?.('fr');
    flushSync();
    expect(target.textContent).toBe('Générique');

    await unmount(harness);
    expect(stopEditorClient).toHaveBeenCalledOnce();
  });

  it('renders the content of the new variant after setVariant', async () => {
    const { harness, target } = mountHarness();

    harness.setVariant('school');
    flushSync();
    expect(target.textContent).toBe('School');

    await unmount(harness);
  });
});
