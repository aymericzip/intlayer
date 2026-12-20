import { describe, expect, it } from 'bun:test';
import type { Dictionary } from '@intlayer/types/dictionary';
import { checkFlagContent, formatFlagContentIssue } from './checkFlagContent';

const createDictionary = (variant?: string): Dictionary =>
  ({ key: 'cta', content: {}, variant }) as Dictionary;

describe('checkFlagContent', () => {
  const flags = {
    copy: { type: 'string' as const, values: ['default', 'urgent', 'calm'] },
    'new-hero': { type: 'boolean' as const },
  };

  it('reports missing variants and unknown dictionaries', () => {
    const issues = checkFlagContent(
      flags,
      {
        'copy-test': { flag: 'copy', dictionaries: ['cta', 'missing'] },
        hero: { flag: 'new-hero', dictionaries: ['hero'] },
      },
      {
        cta: [createDictionary(), createDictionary('urgent')],
        hero: [createDictionary('new-hero')],
      }
    );

    expect(issues).toEqual([
      {
        kind: 'missing-variant',
        dictionaryKey: 'cta',
        flagKey: 'copy',
        value: 'calm',
        variant: 'calm',
      },
      { kind: 'unknown-dictionary', dictionaryKey: 'missing', flagKey: 'copy' },
    ]);
    expect(formatFlagContentIssue(issues[0]!)).toContain('no variant "calm"');
  });

  it('finds nothing when every value has its variant', () => {
    expect(
      checkFlagContent(
        flags,
        { hero: { flag: 'new-hero', dictionaries: ['hero'] } },
        { hero: [createDictionary('new-hero')] }
      )
    ).toEqual([]);
  });
});
