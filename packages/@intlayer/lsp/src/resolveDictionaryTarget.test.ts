import { describe, expect, it } from 'bun:test';
import {
  findContentPath,
  getFallbackNamespacePath,
  getFallbackNamespaceUsages,
  getUsageTargetCandidates,
  resolveDictionaryTarget,
  resolveDictionaryTargets,
} from './resolveDictionaryTarget';

type TestDictionary = { key: string; content: unknown };

/** Loader over an in-memory `key → content` map. */
const createLoader =
  (catalog: Record<string, unknown>) =>
  (dictionaryKey: string): TestDictionary[] | undefined =>
    dictionaryKey in catalog
      ? [{ key: dictionaryKey, content: catalog[dictionaryKey] }]
      : undefined;

describe('findContentPath', () => {
  it('walks nested objects', () => {
    expect(
      findContentPath({ hero: { title: 'Hi' } }, ['hero', 'title'])
    ).toEqual(['hero', 'title']);
  });

  it('matches flat dotted keys, alone or mixed with nesting', () => {
    const content = {
      'shared.footer.github': 'GitHub',
      settings: { 'profile.title': 'Profile' },
    };

    expect(findContentPath(content, ['shared', 'footer', 'github'])).toEqual([
      'shared.footer.github',
    ]);
    expect(findContentPath(content, ['settings', 'profile', 'title'])).toEqual([
      'settings',
      'profile.title',
    ]);
  });

  it('reads through translation nodes', () => {
    const content = {
      title: { nodeType: 'translation', translation: { en: { short: 'x' } } },
    };

    expect(findContentPath(content, ['title', 'short'])).toEqual([
      'title',
      'short',
    ]);
  });

  it('returns null for a missing field', () => {
    expect(findContentPath({ hero: {} }, ['hero', 'title'])).toBeNull();
  });
});

describe('getUsageTargetCandidates', () => {
  it('adds the whole-file catalog fallbacks', () => {
    expect(
      getUsageTargetCandidates({
        dictionaryKey: 'shared',
        fieldPath: ['footer'],
      })
    ).toEqual([
      { dictionaryKey: 'shared', fieldPath: ['footer'] },
      { dictionaryKey: 'index', fieldPath: ['shared', 'footer'] },
      { dictionaryKey: 'index', fieldPath: ['footer'] },
    ]);
  });

  it("uses lingui's `messages` catalog", () => {
    expect(
      getUsageTargetCandidates({
        dictionaryKey: 'messages',
        fieldPath: ['mockBanner'],
        library: 'lingui',
      })
    ).toContainEqual({ dictionaryKey: 'mockBanner', fieldPath: [] });
  });
});

describe('resolveDictionaryTarget', () => {
  it('keeps a direct match', async () => {
    const resolved = await resolveDictionaryTarget(
      { dictionaryKey: 'home', fieldPath: ['title'] },
      createLoader({ home: { title: 'Home' }, index: { home: { title: 'x' } } })
    );

    expect(resolved).toMatchObject({
      dictionaryKey: 'home',
      fieldPath: ['title'],
      isFieldResolved: true,
    });
  });

  it('falls back to the index catalog with flat keys (i18next)', async () => {
    const resolved = await resolveDictionaryTarget(
      { dictionaryKey: 'shared', fieldPath: ['footer', 'github'] },
      createLoader({ index: { 'shared.footer.github': 'GitHub' } })
    );

    expect(resolved).toMatchObject({
      dictionaryKey: 'index',
      fieldPath: ['shared.footer.github'],
      isFieldResolved: true,
    });
  });

  it('prefers a candidate whose field exists over one whose dictionary exists', async () => {
    const resolved = await resolveDictionaryTarget(
      { dictionaryKey: 'footer', fieldPath: ['github'] },
      createLoader({ footer: {}, index: { footer: { github: 'GitHub' } } })
    );

    expect(resolved).toMatchObject({
      dictionaryKey: 'index',
      fieldPath: ['footer', 'github'],
    });
  });

  it('falls back to the existing dictionary when the field is missing', async () => {
    const resolved = await resolveDictionaryTarget(
      { dictionaryKey: 'footer', fieldPath: ['missing'] },
      createLoader({ footer: { github: 'GitHub' } })
    );

    expect(resolved).toMatchObject({
      dictionaryKey: 'footer',
      fieldPath: ['missing'],
      isFieldResolved: false,
    });
  });

  it('returns null when no candidate dictionary is built', async () => {
    expect(
      await resolveDictionaryTarget(
        { dictionaryKey: 'footer', fieldPath: ['github'] },
        createLoader({})
      )
    ).toBeNull();
  });
});

describe('resolveDictionaryTargets fallback namespaces (i18next fallbackNS)', () => {
  const catalog = {
    app: { title: 'Dashboard' },
    common: { title: 'Common', actions: { save: 'Save' } },
    shared: { actions: { save: 'Enregistrer' } },
  };
  const listDictionaryKeys = () => Object.keys(catalog);

  it('finds a key missing from its namespace in every other dictionary', async () => {
    const resolvedTargets = await resolveDictionaryTargets(
      {
        dictionaryKey: 'app',
        fieldPath: ['actions', 'save'],
        library: 'react-i18next',
      },
      createLoader(catalog),
      listDictionaryKeys
    );

    expect(resolvedTargets).toMatchObject([
      {
        dictionaryKey: 'common',
        fieldPath: ['actions', 'save'],
        isFieldResolved: true,
        isFallbackNamespace: true,
      },
      { dictionaryKey: 'shared', isFallbackNamespace: true },
    ]);
  });

  it('keeps the own-namespace match only, when there is one', async () => {
    const resolvedTargets = await resolveDictionaryTargets(
      { dictionaryKey: 'app', fieldPath: ['title'], library: 'i18next' },
      createLoader(catalog),
      listDictionaryKeys
    );

    expect(resolvedTargets).toHaveLength(1);
    expect(resolvedTargets[0]).toMatchObject({
      dictionaryKey: 'app',
      isFieldResolved: true,
    });
    expect(resolvedTargets[0]?.isFallbackNamespace).toBeUndefined();
  });

  it('searches the whole id when the namespace came from it (`i18n.t`)', async () => {
    const resolved = await resolveDictionaryTarget(
      {
        dictionaryKey: 'actions',
        fieldPath: ['save'],
        library: 'i18next',
        isNamespaceFromMessageId: true,
      },
      createLoader(catalog),
      listDictionaryKeys
    );

    expect(resolved).toMatchObject({
      dictionaryKey: 'common',
      fieldPath: ['actions', 'save'],
      isFallbackNamespace: true,
    });
  });

  it('does not apply to libraries without fallbackNS', async () => {
    const resolved = await resolveDictionaryTarget(
      {
        dictionaryKey: 'app',
        fieldPath: ['actions', 'save'],
        library: 'next-intl',
      },
      createLoader(catalog),
      listDictionaryKeys
    );

    expect(resolved).toMatchObject({
      dictionaryKey: 'app',
      isFieldResolved: false,
    });
  });

  it('needs the dictionary key lister', async () => {
    const resolved = await resolveDictionaryTarget(
      {
        dictionaryKey: 'app',
        fieldPath: ['actions', 'save'],
        library: 'react-i18next',
      },
      createLoader(catalog)
    );

    expect(resolved?.isFieldResolved).toBe(false);
  });
});

describe('getFallbackNamespacePath', () => {
  it('keeps the key path of a declared namespace', () => {
    expect(
      getFallbackNamespacePath({
        dictionaryKey: 'app',
        fieldPath: ['actions', 'save'],
        library: 'react-i18next',
      })
    ).toEqual(['actions', 'save']);
  });

  it('returns null outside the i18next family', () => {
    expect(
      getFallbackNamespacePath({
        dictionaryKey: 'app',
        fieldPath: ['title'],
        library: 'vue-i18n',
      })
    ).toBeNull();
  });
});

describe('getFallbackNamespaceUsages', () => {
  const loadDictionaries = createLoader({
    app: { title: 'Dashboard' },
    common: { title: 'Common', actions: { save: 'Save' } },
  });

  it('re-targets the usages whose key only the fallback dictionary declares', async () => {
    const fallbackUsages = await getFallbackNamespaceUsages(
      [
        {
          dictionaryKey: 'app',
          fieldPath: ['actions', 'save'],
          library: 'react-i18next',
        },
        {
          dictionaryKey: 'app',
          fieldPath: ['title'],
          library: 'react-i18next',
        },
        {
          dictionaryKey: 'app',
          fieldPath: ['actions', 'save'],
          library: 'next-intl',
        },
      ],
      'common',
      loadDictionaries
    );

    expect(fallbackUsages).toEqual([
      {
        dictionaryKey: 'common',
        fieldPath: ['actions', 'save'],
        library: 'react-i18next',
      },
    ]);
  });

  it('returns nothing when the dictionary is not built', async () => {
    expect(
      await getFallbackNamespaceUsages(
        [
          {
            dictionaryKey: 'app',
            fieldPath: ['actions', 'save'],
            library: 'i18next',
          },
        ],
        'missing',
        loadDictionaries
      )
    ).toEqual([]);
  });
});
