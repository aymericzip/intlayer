import { describe, expect, it } from 'bun:test';
import type { ContentRule, IntlayerConfig } from '@intlayer/types/config';
import { explainContentRule } from './explainContentRule';

const baseDir = '/project';

const getConfiguration = (content: ContentRule[]) =>
  ({
    content: { rules: content },
    system: { baseDir },
    internationalization: { locales: ['en', 'fr'], defaultLocale: 'en' },
  }) as unknown as IntlayerConfig;

describe('explainContentRule', () => {
  it('names the most precise rule and the ones set aside', async () => {
    const explanation = await explainContentRule(
      '/project/src/pages/home/Hero.tsx',
      getConfiguration([
        { code: 'src/**/*.tsx', content: './{{fileName}}.content.ts' },
        {
          code: 'src/pages/home/**/*.tsx',
          content: ({ locale }) => `/locales/${locale}/home.json`,
        },
      ]),
      { key: 'hero' }
    );

    expect(explanation).toMatchObject({
      kind: 'component',
      key: 'hero',
      matches: [
        { label: 'content[1]', pattern: 'src/pages/home/**/*.tsx' },
        {
          label: 'content[0]',
          pattern: 'src/**/*.tsx',
          rejection: 'less-precise',
        },
        { label: 'fallback rule', rejection: 'fallback' },
      ],
      contentFiles: [
        { filePath: '/project/locales/en/home.json', locales: ['en'] },
        { filePath: '/project/locales/fr/home.json', locales: ['fr'] },
      ],
    });
  });

  it('falls back when no rule has a matching `code`', async () => {
    const explanation = await explainContentRule(
      '/project/src/Hero.tsx',
      getConfiguration([]),
      { key: 'hero' }
    );

    expect(explanation).toMatchObject({
      kind: 'component',
      matches: [{ label: 'fallback rule' }],
      // No tsconfig.json: a JavaScript project
      contentFiles: [{ filePath: '/project/src/hero.content.js' }],
    });
  });

  it('names the rule that leaves a component out', async () => {
    const explanation = await explainContentRule(
      '/project/src/admin/Hero.tsx',
      getConfiguration([
        { code: 'src/**', exclude: ['src/admin'] },
        { code: '**/*.tsx' },
      ]),
      { key: 'hero' }
    );

    expect(explanation).toMatchObject({
      kind: 'component',
      matches: [],
      contentFiles: [],
      error:
        'Left out by the `exclude` of content[0]: no content is extracted from it.',
    });
  });

  it('describes a message file', async () => {
    const explanation = await explainContentRule(
      '/project/messages/en.json',
      getConfiguration([{ format: 'next-intl' }]),
      { key: 'en' }
    );

    expect(explanation).toEqual({
      kind: 'content',
      matches: [
        {
          label: 'content[0]',
          pattern: 'messages/en.json',
          field: 'content',
        },
      ],
      syntax: 'icu',
      splitKeys: true,
      isReadOnly: false,
    });
  });
});
