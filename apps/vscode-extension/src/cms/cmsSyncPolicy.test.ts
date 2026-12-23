import { describe, expect, it } from 'bun:test';
import type { Dictionary } from '@intlayer/types/dictionary';
import {
  getChangedDictionaryKeys,
  getLastUpdateByKey,
  getSyncCommitMessage,
  resolveTargetEnvironment,
  SYNC_COMMIT_SUBJECT,
  shouldPullDictionary,
  shouldPullHybridDictionary,
} from './cmsSyncPolicy';

describe('resolveTargetEnvironment', () => {
  const staging = { id: 'staging-id', name: 'staging', isDefault: true };
  const production = {
    id: 'production-id',
    name: 'Production',
    isDefault: false,
  };

  it('prefers the environment named production', () => {
    expect(resolveTargetEnvironment([staging, production])).toBe(production);
  });

  it('falls back to the default environment', () => {
    expect(
      resolveTargetEnvironment([
        { id: 'preview-id', name: 'preview', isDefault: false },
        staging,
      ])
    ).toBe(staging);
  });

  it('returns undefined without environments', () => {
    expect(resolveTargetEnvironment()).toBeUndefined();
    expect(resolveTargetEnvironment([])).toBeUndefined();
  });
});

describe('shouldPullDictionary', () => {
  const declaration = (location: Dictionary['location']) =>
    [{ key: 'home', content: {}, location }] as Dictionary[];

  it('pulls hybrid dictionaries declared locally', () => {
    expect(shouldPullDictionary(declaration('hybrid'), false)).toBe(true);
  });

  it('skips hybrid dictionaries the CMS commits to the repository', () => {
    expect(shouldPullDictionary(declaration('hybrid'), true)).toBe(false);
  });

  it('never writes remote-only dictionaries to disk', () => {
    expect(shouldPullDictionary(undefined, false)).toBe(false);
    expect(shouldPullDictionary(declaration('remote'), false)).toBe(false);
  });

  it('never pulls local or plugin dictionaries', () => {
    expect(shouldPullDictionary(declaration('local'), false)).toBe(false);
    expect(shouldPullDictionary(declaration('plugin'), false)).toBe(false);
  });
});

describe('shouldPullHybridDictionary', () => {
  it('pulls when the CMS edit is newer than the last commit', () => {
    expect(shouldPullHybridDictionary(2000, 1000)).toBe(true);
  });

  it('pulls a file never committed', () => {
    expect(shouldPullHybridDictionary(2000, undefined)).toBe(true);
  });

  it('keeps local commits newer than the CMS edit', () => {
    expect(shouldPullHybridDictionary(1000, 2000)).toBe(false);
    expect(shouldPullHybridDictionary(1000, 1000)).toBe(false);
  });

  it('skips dictionaries missing from the CMS', () => {
    expect(shouldPullHybridDictionary(undefined, undefined)).toBe(false);
  });
});

describe('getSyncCommitMessage', () => {
  it('lists the sorted dictionary keys under the subject', () => {
    expect(getSyncCommitMessage(['home', 'about'])).toBe(
      `${SYNC_COMMIT_SUBJECT}\n\n- about\n- home`
    );
  });

  it('keeps the subject within the commitlint header limit', () => {
    expect(SYNC_COMMIT_SUBJECT.length).toBeLessThanOrEqual(100);
  });
});

describe('CMS update times', () => {
  it('keeps the last update of the dictionaries sharing a key', () => {
    expect(
      getLastUpdateByKey({
        'id-1': { key: 'hero', updatedAt: 1 },
        'id-2': { key: 'hero', updatedAt: 3 },
        'id-3': { key: 'home', updatedAt: 2 },
      })
    ).toEqual(
      new Map([
        ['hero', 3],
        ['home', 2],
      ])
    );
    expect(getLastUpdateByKey(null).size).toBe(0);
  });

  it('lists the keys added or edited since the last read', () => {
    expect(
      getChangedDictionaryKeys(
        new Map([
          ['same', 1],
          ['edited', 1],
          ['deleted', 1],
        ]),
        new Map([
          ['same', 1],
          ['edited', 2],
          ['added', 1],
        ])
      )
    ).toEqual(['edited', 'added']);
  });
});
