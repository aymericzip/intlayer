import { describe, expect, it, vi } from 'bun:test';
import type { QualifiedDictionaryGroup } from '@intlayer/types/dictionary';
import { render } from '../../test/render';

vi.mock('@intlayer/config/built', () => {
  const config = {
    analytics: { enabled: false },
    auth: {},
    editor: { enabled: false },
    internationalization: { defaultLocale: 'en', locales: ['en', 'fr'] },
    liveContent: { enabled: false },
    routing: {
      storage: { cookies: [], localStorage: [], sessionStorage: [] },
    },
    studio: {},
  };
  return { ...config, default: config };
});

const flagEntry = vi.hoisted(() => ({
  value: 'default',
}));

/** Every visitor of the page gets `value`; the server render, `default`. */
const createDefinitions = (value: string) => ({
  'cta-copy': {
    content: { dictionaries: ['cta'] },
    rules: [{ kind: 'rollout', percentage: 100, value }],
  },
});

// The browser entry core imports (this package does not depend on it directly)
vi.mock('../../../@intlayer/entry/dist/esm/flags.browser.mjs', () => {
  const values = { 'cta-copy': 'default' };

  return {
    getFlags: () => values,
    getFlagDefinitions: () => createDefinitions(flagEntry.value),
  };
});

import { getFlagStore } from '@intlayer/core/flags';
import { IntlayerProviderContent } from './IntlayerProvider';
import { useDictionary } from './useDictionary';

const ctaGroup = {
  key: 'cta',
  qualifierTypes: ['variant'],
  content: {
    default: { title: 'Checkout' },
    urgent: { title: 'Checkout now' },
  },
} as unknown as QualifiedDictionaryGroup;

describe('content driven by a feature flag (Solid)', () => {
  it('follows a change of the rules, the flag values staying the same', async () => {
    const Cta = () => {
      const content = useDictionary(ctaGroup);

      return <p>{content.title}</p>;
    };
    const { container } = render(() => (
      <IntlayerProviderContent locale="en">
        <Cta />
      </IntlayerProviderContent>
    ));
    // Lets the component mount: it follows the flags from then on
    await new Promise((resolve) => setTimeout(resolve, 0));
    expect(container.textContent).toBe('Checkout');

    // As a CMS edit of the rules does
    flagEntry.value = 'urgent';
    getFlagStore().notify();

    await vi.waitFor(() => expect(container.textContent).toBe('Checkout now'));
  });
});
