import { describe, expect, it } from 'bun:test';
import {
  findFlagContentConflicts,
  getFlagContentBindings,
} from './flagContentBindings';

describe('getFlagContentBindings', () => {
  it('gathers the dictionaries and tables of the experiments of each flag', () => {
    expect(
      getFlagContentBindings({
        'copy-fr': { flag: 'copy', dictionaries: ['cta'] },
        'copy-test': { flag: 'copy', database: ['post'] },
        rollout: {
          flag: 'beta',
          rules: [{ kind: 'rollout', percentage: 10, value: true }],
        },
      })
    ).toEqual({ copy: { dictionaries: ['cta'], tables: ['post'] } });
    expect(getFlagContentBindings(undefined)).toEqual({});
  });
});

describe('findFlagContentConflicts', () => {
  it('reports the content driven by a configuration flag and a CMS flag', () => {
    expect(
      findFlagContentConflicts([
        {
          key: 'copy',
          kind: 'code',
          content: { dictionaries: ['cta', 'hero'], tables: [] },
        },
        {
          key: 'content.cta',
          kind: 'content',
          content: { dictionaries: ['cta'], tables: [] },
        },
        {
          key: 'table.post',
          kind: 'content',
          content: { dictionaries: [], tables: ['post'] },
        },
      ])
    ).toEqual([
      {
        type: 'dictionary',
        name: 'cta',
        flagKey: 'copy',
        contentFlagKey: 'content.cta',
      },
    ]);
  });
});
