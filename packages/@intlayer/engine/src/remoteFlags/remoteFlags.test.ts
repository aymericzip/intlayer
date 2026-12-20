import { describe, expect, it } from 'bun:test';
import type { FlagAPI } from '@intlayer/api';
import { getRemoteFlagState, toRemoteFlagDefinition } from './remoteFlags';

describe('toRemoteFlagDefinition', () => {
  it('converts targets and rollouts, and skips an experiment without arms', () => {
    expect(
      toRemoteFlagDefinition({
        rules: [
          { id: 'a', kind: 'target', when: { locales: ['fr'] }, value: true },
          { id: 'b', kind: 'rollout', percentage: 10, value: true },
          { id: 'c', kind: 'experiment', experimentKey: 'legacy' },
        ],
      })
    ).toEqual({
      rules: [
        { kind: 'target', when: { locales: ['fr'] }, value: true },
        { kind: 'rollout', id: 'b', percentage: 10, value: true },
      ],
    });
    expect(toRemoteFlagDefinition({ rules: [] })).toBeUndefined();
  });
});

describe('getRemoteFlagState', () => {
  it('keeps the declared flags and the content flags of the CMS', () => {
    const flags = [
      {
        key: 'copy',
        kind: 'code',
        value: 'urgent',
        rules: [
          {
            id: 'x',
            kind: 'experiment',
            experimentKey: 'copy-test',
            arms: [
              { value: 'default', weight: 1 },
              { value: 'urgent', weight: 1 },
            ],
          },
        ],
      },
      {
        key: 'content.cta',
        kind: 'content',
        value: 'b',
        rules: [],
        content: { dictionaries: ['cta'], tables: [] },
      },
      { key: 'removed', kind: 'code', value: true, rules: [] },
    ] as unknown as FlagAPI[];

    expect(
      getRemoteFlagState(
        { copy: { type: 'string', values: ['default', 'urgent'] } },
        flags
      )
    ).toEqual({
      values: { copy: 'urgent' },
      contentFlagValues: { 'content.cta': 'b' },
      definitions: {
        copy: {
          rules: [
            {
              kind: 'experiment',
              experiment: 'copy-test',
              arms: [
                { value: 'default', weight: 1 },
                { value: 'urgent', weight: 1 },
              ],
            },
          ],
        },
        'content.cta': { content: { dictionaries: ['cta'] } },
      },
    });
  });
});
