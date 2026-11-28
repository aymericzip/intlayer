import type { i18n } from 'i18next';
import { renderToString } from 'react-dom/server';
import { afterEach, describe, expect, it, vi } from 'vitest';

// Every `@intlayer/config/built` export: `useLocale` (react-intlayer) reads
// several of them
const mockConfig = vi.hoisted(() => ({
  internationalization: { defaultLocale: 'en', locales: ['en', 'fr'] },
  routing: { mode: 'prefix-no-default', storage: [], basePath: '' },
  editor: { enabled: false },
  analytics: {},
  dictionary: {},
  content: {},
  system: {},
  log: { mode: 'disabled' },
  ai: {},
  build: {},
  compiler: {},
  schemas: {},
  plugins: [],
}));

vi.mock('@intlayer/config/built', () => ({
  ...mockConfig,
  default: mockConfig,
}));

const registry = vi.hoisted(
  () =>
    ({
      common: { title: 'Common title' },
      translation: { title: 'Translation title' },
    }) as Record<string, unknown>
);

// Plain functions, not `vi.fn`: this package's vitest config resets mocks
// before each test.
vi.mock('@intlayer/dictionaries-entry', () => ({
  getDictionaries: () => registry,
}));

vi.mock('@intlayer/core/interpreter', async (importOriginal) => ({
  ...(await importOriginal<typeof import('@intlayer/core/interpreter')>()),
  getIntlayer: (namespace: string) => registry[namespace],
}));

import { setI18n } from './globalI18n';
import { useTranslationLoose } from './useTranslation';

/** Renders the `title` key read through a namespace-less `useTranslation()`. */
const TitleProbe = () => {
  const { t } = useTranslationLoose();
  return <>{t('title')}</>;
};

describe('useTranslation default namespace', () => {
  afterEach(() => {
    setI18n(null as unknown as i18n);
  });

  it("uses the registered instance's defaultNS without a namespace", () => {
    setI18n({ options: { defaultNS: 'common' } } as unknown as i18n);

    expect(renderToString(<TitleProbe />)).toBe('Common title');
  });

  it('falls back to `translation` without a registered instance', () => {
    expect(renderToString(<TitleProbe />)).toBe('Translation title');
  });
});
