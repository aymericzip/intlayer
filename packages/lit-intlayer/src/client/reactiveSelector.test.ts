import { describe, expect, it, vi } from 'bun:test';
import type { ReactiveController, ReactiveControllerHost } from 'lit';

vi.mock('@intlayer/config/built', () => {
  const config = {
    internationalization: { locales: ['en', 'fr'], defaultLocale: 'en' },
    routing: {
      storage: { cookies: [], localStorage: [], sessionStorage: [] },
    },
    editor: { enabled: false },
  };
  return { ...config, default: config };
});

const getDictionaryMock = vi.hoisted(() =>
  vi.fn((_dictionary: unknown, argument?: { variant?: string } | string) => ({
    variant: typeof argument === 'object' ? argument.variant : undefined,
  }))
);

// Exposes the variant each read resolves
vi.mock('../getDictionary', () => ({ getDictionary: getDictionaryMock }));

import { useDictionary } from './useDictionary';

/** Minimal Lit host: runs `hostUpdate` the way `ReactiveElement` does. */
const createHost = () => {
  const controllers: ReactiveController[] = [];
  const host: ReactiveControllerHost & { update: () => void } = {
    addController: (controller) => {
      controllers.push(controller);
    },
    removeController: () => {},
    requestUpdate: () => {},
    updateComplete: Promise.resolve(true),
    update: () => {
      for (const controller of controllers) controller.hostUpdate?.();
    },
  };

  return host;
};

const heroDictionary = { key: 'hero', content: {} };

describe('reactive selector (Lit)', () => {
  it('calls a function selector again on each host update', () => {
    const host = createHost();
    let variant = 'default';
    const content = useDictionary(heroDictionary as never, () => ({
      variant,
    })).observe(host) as unknown as { variant: string };

    expect(content.variant).toBe('default');

    variant = 'promo';
    host.update();

    expect(content.variant).toBe('promo');
  });

  it('skips the read when the function returns the same selector', () => {
    const host = createHost();
    const content = useDictionary(heroDictionary as never, () => ({
      variant: 'holiday',
    })).observe(host) as unknown as { variant: string };

    expect(content.variant).toBe('holiday');
    const readCount = getDictionaryMock.mock.calls.length;

    host.update();

    expect(content.variant).toBe('holiday');
    expect(getDictionaryMock.mock.calls.length).toBe(readCount);
  });

  it('keeps reading a plain selector object', () => {
    const content = useDictionary(
      heroDictionary as never,
      {
        variant: 'promo',
      } as never
    ) as unknown as { variant: string };

    expect(content.variant).toBe('promo');
  });
});
