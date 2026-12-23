import { afterEach, describe, expect, it, vi } from 'bun:test';
import type { QualifiedDictionaryGroup } from '@intlayer/types/dictionary';
import {
  type App,
  createApp,
  defineComponent,
  h,
  nextTick,
  shallowRef,
  toValue,
} from 'vue';

vi.mock('@intlayer/config/built', () => {
  const config = {
    internationalization: { defaultLocale: 'en', locales: ['en', 'fr'] },
    liveContent: { enabled: false },
    routing: {
      storage: { cookies: [], localStorage: [], sessionStorage: [] },
    },
  };
  return { ...config, default: config };
});

// The plugins of the binding are not under test: plain interpretation
vi.mock('../getDictionary', async () => ({
  getDictionary: (await import('@intlayer/core/interpreter')).getDictionary,
}));

// The entry core imports (this package does not depend on it directly)
vi.mock('../../../@intlayer/entry/dist/esm/flags.mjs', () => ({
  getFlags: () => ({ 'cta-copy': 'default' }),
  getFlagDefinitions: () => ({
    'cta-copy': {
      content: { dictionaries: ['cta'] },
      rules: [{ kind: 'rollout', percentage: 100, value: 'urgent' }],
    },
  }),
}));

import { useDictionary } from './useDictionary';

const createGroup = (key: string): QualifiedDictionaryGroup =>
  ({
    key,
    qualifierTypes: ['variant'],
    content: {
      default: { title: `${key} default` },
      urgent: { title: `${key} urgent` },
    },
  }) as unknown as QualifiedDictionaryGroup;

describe('content driven by a feature flag (Vue)', () => {
  let application: App | undefined;

  afterEach(() => {
    application?.unmount();
    application = undefined;
  });

  it('serves the visitor variant after switching to a driven dictionary', async () => {
    const dictionary = shallowRef(createGroup('plain'));
    const container = document.createElement('div');
    application = createApp(
      defineComponent({
        setup: () => {
          const content = useDictionary(dictionary);

          return () => h('p', toValue(content.title));
        },
      })
    );
    application.mount(container);
    await nextTick();
    expect(container.textContent).toBe('plain default');

    dictionary.value = createGroup('cta');
    await nextTick();
    expect(container.textContent).toBe('cta urgent');
  });
});
