import { describe, expect, it, vi } from 'bun:test';
import type { DictionaryAPI } from '@intlayer/backend-contract/dictionary';
import type { GlossaryTermAPI } from '@intlayer/backend-contract/glossary';
import {
  matchDictionaries,
  parseDictionary,
  type PortableDictionary,
  toPortableDictionary,
} from '../Dashboard/DictionaryListDashboard/dictionaryTransfer';
import {
  importFunnels,
  parseFunnel,
} from '../Dashboard/Funnels/funnelTransfer';
import { importTags, parseTag } from '../Dashboard/TagForm/tagTransfer';
import {
  importGlossaryTerms,
  parseTerm,
} from '../Glossary/utils/glossaryTransfer';

const createStored = (fields: object) =>
  ({ content: {}, projectIds: ['project'], ...fields }) as DictionaryAPI;
const createImported = (fields: object) =>
  ({ content: {}, ...fields }) as PortableDictionary;

describe('dictionary import', () => {
  it('leaves out the fields of the server', () => {
    expect(
      toPortableDictionary({
        id: '1',
        key: 'home',
        content: 'Hello',
        projectIds: ['project'],
        creatorId: 'user',
        versionList: ['v1'],
        updatedAt: '2026-01-01',
      })
    ).toEqual({ id: '1', key: 'home', content: 'Hello' });
  });

  it('needs a key and a content', () => {
    expect(parseDictionary({ key: 'home' })).toBeUndefined();
    expect(parseDictionary({ content: {} })).toBeUndefined();
    expect(parseDictionary({ key: 'home', content: {} })).toBeDefined();
  });

  it('updates the same id, then the same key and variant', () => {
    const stored = [
      createStored({ id: '1', key: 'home' }),
      createStored({ id: '2', key: 'hero', variant: 'summer' }),
    ];
    const ids = matchDictionaries(
      [
        createImported({ id: '1', key: 'home' }),
        // From another project: its id is unknown here
        createImported({ id: '9', key: 'hero', variant: 'summer' }),
        createImported({ id: '8', key: 'hero', variant: 'winter' }),
        // Same key as an entry that already updates the dictionary
        createImported({ key: 'home' }),
      ],
      stored
    ).map(({ id }) => id as string | undefined);

    expect(ids).toEqual(['1', '2', undefined, undefined]);
  });
});

describe('tag import', () => {
  it('updates the known keys and adds the others', async () => {
    const addTag = vi.fn(async () => undefined);
    const updateTag = vi.fn(async () => undefined);
    const tags = ['home', 'inline', 'new'].flatMap(
      (key) => parseTag({ key, id: 'ignored' }) ?? []
    );

    await importTags(
      tags,
      [
        { id: '1', key: 'home', projectId: 'p', organizationId: 'o' },
        // Only written in dictionaries
        { key: 'inline', projectId: 'p', organizationId: 'o' },
      ],
      { addTag, updateTag }
    );

    expect(updateTag.mock.calls).toEqual([
      ['1', expect.objectContaining({ key: 'home' })],
    ] as never);
    expect(addTag).toHaveBeenCalledTimes(2);
  });
});

describe('glossary import', () => {
  it('sends the changes only, and skips the configuration', async () => {
    const addTerm = vi.fn(async () => undefined);
    const updateTerm = vi.fn(async () => undefined);
    const stored: GlossaryTermAPI[] = [
      {
        source: 'configuration',
        term: 'Intlayer',
        translate: false,
        translations: {},
      },
      {
        id: '1',
        source: 'studio',
        term: 'Dashboard',
        translate: true,
        translations: { fr: 'Tableau', de: 'Übersicht' },
        description: 'Home',
      },
      {
        id: '2',
        source: 'studio',
        term: 'Tag',
        translate: true,
        translations: {},
      },
    ];
    const terms = [
      { term: 'intlayer', translate: false },
      { term: 'dashboard', translations: { fr: 'Tableau de bord' } },
      { term: 'Tag', translate: true },
      { term: 'Flag', translations: { fr: 'Drapeau', de: 3 } },
    ].flatMap((entry) => parseTerm(entry) ?? []);

    const report = await importGlossaryTerms(terms, stored, {
      addTerm,
      updateTerm,
    });

    expect(report).toEqual({ savedCount: 4, failures: [] });
    expect(updateTerm.mock.calls).toEqual([
      ['1', { term: 'dashboard', translations: { fr: 'Tableau de bord' } }],
    ] as never);
    expect(addTerm.mock.calls).toEqual([
      [{ term: 'Flag', translate: true, translations: { fr: 'Drapeau' } }],
    ] as never);
  });
});

describe('funnel import', () => {
  it('updates the funnel with the same name', async () => {
    const addFunnel = vi.fn(async () => undefined);
    const updateFunnel = vi.fn(async () => undefined);
    const steps = [
      { id: 'first', targets: [{ type: 'page' as const, value: '/pricing' }] },
    ];
    const funnel = parseFunnel({ id: 'other', name: 'Signup', steps });

    expect(parseFunnel({ name: 'Signup', steps: [] })).toBeUndefined();
    expect(funnel).toEqual({ name: 'Signup', steps });

    await importFunnels(
      [funnel!],
      [
        {
          id: '1',
          projectId: 'p',
          name: 'Signup',
          steps,
          createdAt: '',
          updatedAt: '',
        },
      ],
      { addFunnel, updateFunnel }
    );

    expect(updateFunnel.mock.calls).toEqual([['1', funnel]] as never);
    expect(addFunnel).not.toHaveBeenCalled();
  });
});
