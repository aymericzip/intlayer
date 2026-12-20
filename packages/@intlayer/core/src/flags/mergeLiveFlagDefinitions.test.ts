import { describe, expect, it } from 'bun:test';
import type { FlagDefinitions } from '@intlayer/types/flag';
import {
  attachRemoteFlagDefinitions,
  mergeLiveFlagDefinitions,
} from './getFlag';

const configRule = { kind: 'target' as const, when: {}, value: 'urgent' };
const cmsRule = {
  kind: 'rollout' as const,
  id: 'r1',
  percentage: 10,
  value: 'calm',
};

const bundledDefinitions: FlagDefinitions = attachRemoteFlagDefinitions(
  { copy: { rules: [configRule], content: { dictionaries: ['cta'] } } },
  {
    copy: { rules: [cmsRule] },
    'content.hero': { content: { dictionaries: ['hero'] } },
  }
);

describe('mergeLiveFlagDefinitions', () => {
  it('applies the CMS rules of the build before those of the configuration', () => {
    expect(mergeLiveFlagDefinitions(bundledDefinitions, undefined)).toEqual({
      copy: {
        rules: [cmsRule, configRule],
        content: { dictionaries: ['cta'] },
      },
      'content.hero': { content: { dictionaries: ['hero'] } },
    });
  });

  it('replaces the CMS part of the build with the live one', () => {
    expect(mergeLiveFlagDefinitions(bundledDefinitions, {})).toEqual({
      copy: { rules: [configRule], content: { dictionaries: ['cta'] } },
    });
  });

  it('keeps the identity of a build without CMS part and without live state', () => {
    const definitions: FlagDefinitions = { copy: { rules: [configRule] } };

    expect(mergeLiveFlagDefinitions(definitions, undefined)).toBe(definitions);
  });
});
