import { describe, expect, it } from 'bun:test';
import type { ContentRule } from '@intlayer/types/contentRule';
import {
  getDeclarationExtensions,
  getDeclarationSuffixes,
  hasDeclarationExtension,
} from './declarationExtension';

describe('getDeclarationSuffixes', () => {
  const cases: [string, ContentRule[], string[]][] = [
    ['no rule', [], ['.content']],
    [
      'a rule covering the project',
      [
        {
          code: '**/*',
          content: ({ componentName }) => `./${componentName}.i18n.ts`,
        },
      ],
      ['.i18n'],
    ],
    [
      'a rule covering a directory',
      [{ code: 'src/shop/**', content: './{{fileName}}.i18n.ts' }],
      ['.content', '.i18n'],
    ],
    [
      'a format left open',
      [{ code: '**/*.tsx', content: './{{fileName}}.i18n.{{format}}' }],
      ['.i18n'],
    ],
    ['a glob without code', [{ content: '/**/*.i18n.*' }], ['.i18n']],
    [
      'the suffix of a more precise rule',
      [
        { code: '**/*', content: './{{fileName}}.i18n.ts' },
        { code: 'legacy/**', content: './{{fileName}}.content.ts' },
      ],
      ['.i18n', '.content'],
    ],
    [
      'message files',
      [
        { code: '**/*', content: './{{fileName}}.{{locale}}.json' },
        { content: './{{key}}.messages.json' },
      ],
      ['.content'],
    ],
    [
      'a path without suffix',
      [{ code: '**/*', content: './{{fileName}}.ts' }],
      ['.content'],
    ],
    [
      'a function that needs real values',
      [
        {
          code: '**/*',
          content: ({ locale }) => {
            throw new Error(locale);
          },
        },
      ],
      ['.content'],
    ],
  ];

  for (const [name, rules, suffixes] of cases) {
    it(`reads ${name}`, () => {
      expect(getDeclarationSuffixes(rules)).toEqual(suffixes);
    });
  }
});

describe('getDeclarationExtensions', () => {
  it('gives every format to a custom suffix', () => {
    const rules: ContentRule[] = [
      { code: '**/*', content: './{{fileName}}.i18n.ts' },
    ];

    expect(getDeclarationExtensions(rules)).toContain('.i18n.md');
    expect(hasDeclarationExtension('src/hero.i18n.ts', rules)).toBe(true);
    expect(hasDeclarationExtension('src/hero.content.ts', rules)).toBe(false);
  });
});
