import { describe, expect, it } from 'bun:test';
import type { GlossaryTermAPI } from '@intlayer/backend-contract/glossary';
import {
  filterGlossaryTerms,
  getAddedTerm,
  getGlossaryTermFormValues,
  getOverriddenTermIds,
  getTermChanges,
} from './glossaryTerms';

const workspace: GlossaryTermAPI = {
  id: 'workspace',
  source: 'studio',
  term: 'Workspace',
  translate: true,
  translations: { fr: 'Espace de travail', de: 'Arbeitsbereich' },
  description: 'Group of projects',
};

describe('getAddedTerm', () => {
  it('leaves out the empty translations', () => {
    expect(
      getAddedTerm({
        term: ' Workspace ',
        isKept: false,
        translations: { fr: ' Espace ', de: ' ', es: undefined },
        description: '',
      })
    ).toEqual({
      term: 'Workspace',
      translate: true,
      translations: { fr: 'Espace' },
    });
  });

  it('sends no translation for a term kept as it is', () => {
    expect(
      getAddedTerm({
        term: 'Intlayer',
        isKept: true,
        translations: { fr: 'Intlayer' },
        description: 'Product',
      })
    ).toEqual({
      term: 'Intlayer',
      translate: false,
      translations: {},
      description: 'Product',
    });
  });
});

describe('getTermChanges', () => {
  it('sends nothing without a change', () => {
    expect(
      getTermChanges(workspace, getGlossaryTermFormValues(workspace))
    ).toEqual({});
  });

  it('only sends the changed translations, an empty one to remove it', () => {
    expect(
      getTermChanges(workspace, {
        ...getGlossaryTermFormValues(workspace),
        translations: {
          fr: 'Espace de travail',
          de: '',
          es: 'Espacio de trabajo',
        },
      })
    ).toEqual({ translations: { de: '', es: 'Espacio de trabajo' } });
  });

  it('sends the changed shared values', () => {
    expect(
      getTermChanges(workspace, {
        term: 'Workspaces',
        isKept: true,
        translations: workspace.translations,
        description: '',
      })
    ).toEqual({ term: 'Workspaces', translate: false, description: '' });
  });
});

it('searches the term, its translations and its meaning', () => {
  const terms = [workspace, { ...workspace, term: 'Tag', translations: {} }];

  expect(filterGlossaryTerms(terms, 'arbeits')).toEqual([workspace]);
  expect(filterGlossaryTerms(terms, 'GROUP')).toEqual(terms);
  expect(filterGlossaryTerms(terms, ' ')).toEqual(terms);
  expect(filterGlossaryTerms(terms, 'missing')).toEqual([]);
});

it('finds the Studio terms replaced by the configuration', () => {
  expect(
    getOverriddenTermIds([
      {
        ...workspace,
        id: undefined,
        source: 'configuration',
        term: 'WORKSPACE',
      },
      workspace,
      { ...workspace, id: 'tag', term: 'Tag' },
    ])
  ).toEqual(new Set(['workspace']));
});
