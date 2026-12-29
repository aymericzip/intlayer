import { describe, expect, it } from 'bun:test';
import { resolve } from 'node:path';
import { resolveContentConfig } from '@intlayer/config/node';
import type { ContentRule, IntlayerConfig } from '@intlayer/types';
import * as Locales from '@intlayer/types/locales';
import { createContentScope } from './contentScope';

const baseDir = resolve('/monorepo/apps/website');

const createScope = (rules: ContentRule[]) =>
  createContentScope({
    system: { baseDir },
    internationalization: {
      locales: [Locales.ENGLISH],
      defaultLocale: Locales.ENGLISH,
    },
    content: resolveContentConfig(rules, baseDir),
  } as unknown as IntlayerConfig);

describe('createContentScope', () => {
  it('keeps the declarations of the project only by default', async () => {
    const isInScope = await createScope([]);

    expect(isInScope('src/hero.content.ts')).toBe(true);
    expect(isInScope('../studio/src/hero.content.ts')).toBe(false);
  });

  it('follows the directories the rules name', async () => {
    const isInScope = await createScope([
      { content: '/src/**/*.content.*' },
      { content: '../../packages/ui/**/*.content.*' },
    ]);

    expect(isInScope('src/hero.content.ts')).toBe(true);
    expect(isInScope('../../packages/ui/src/button.content.ts')).toBe(true);
    expect(isInScope('legacy/hero.content.ts')).toBe(false);
    expect(isInScope('../../packages/other/a.content.ts')).toBe(false);
  });

  it('keeps remote dictionaries and the files of plugins', async () => {
    const isInScope = await createScope([{ content: '/src/**/*.content.*' }]);

    expect(isInScope(undefined)).toBe(true);
    expect(isInScope('locales/en.json')).toBe(true);
  });
});
