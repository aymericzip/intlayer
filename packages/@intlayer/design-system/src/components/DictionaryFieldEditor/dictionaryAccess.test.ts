import { describe, expect, it } from 'bun:test';
import type { Dictionary } from '@intlayer/types/dictionary';
import {
  type DictionaryAccessSession,
  FULL_DICTIONARY_ACCESS,
  getCanSaveDictionary,
  getDictionaryAccess,
} from './dictionaryAccess';

const createSession = (session: object): DictionaryAccessSession =>
  ({
    permissions: ['dictionary:read', 'dictionary:write'],
    roles: ['user', 'org_user', 'project_user'],
    project: {
      configuration: {
        internationalization: {
          locales: ['en', 'fr', 'es'],
          defaultLocale: 'en',
        },
      },
    },
    ...session,
  }) as unknown as DictionaryAccessSession;

const reviewer = { roles: ['user', 'org_user', 'project_reviewer'] };

const dictionary = {
  id: 'id',
  key: 'home',
  content: { title: { $t: { en: 'Home', fr: 'Acceuil' } }, link: '/' },
} as unknown as Dictionary;

const edit = (content: object, fields: object = {}): Dictionary =>
  ({
    ...dictionary,
    ...fields,
    content: { ...(dictionary.content as object), ...content },
  }) as Dictionary;

describe('getDictionaryAccess', () => {
  it('locks nothing without a session, nor for a member without limit', () => {
    expect(getDictionaryAccess(null)).toEqual(FULL_DICTIONARY_ACCESS);
    expect(getDictionaryAccess(createSession({}))).toEqual({
      write: 'full',
      canDelete: false,
      lockedLocales: [],
    });
  });

  it('locks the other locales of a limited member', () => {
    expect(
      getDictionaryAccess(createSession({ allowedLocales: ['fr'] }))
    ).toMatchObject({ write: 'translations', lockedLocales: ['en', 'es'] });
  });

  it('locks the source locale of a reviewer', () => {
    expect(getDictionaryAccess(createSession(reviewer))).toMatchObject({
      write: 'translations',
      lockedLocales: ['en'],
    });
  });

  it('saves nothing for the demo account', () => {
    expect(
      getDictionaryAccess(createSession({ ...reviewer, isDemo: true })).write
    ).toBe('none');
  });
});

describe('getCanSaveDictionary', () => {
  const access = getDictionaryAccess(createSession(reviewer));
  const translation = { title: { $t: { en: 'Home', fr: 'Accueil' } } };

  it('accepts the translations of an unlocked locale', () => {
    expect(getCanSaveDictionary(access, dictionary, edit(translation))).toBe(
      true
    );
  });

  it.each([
    ['a locked locale', edit({ title: { $t: { en: 'Hi', fr: 'Acceuil' } } })],
    ['a shared value', edit({ link: '/home' })],
    ['a new field', edit({ extra: { $t: { fr: 'x' } } })],
    ['another field', edit(translation, { title: 'New' })],
  ])('refuses %s', (_name, editedDictionary) => {
    expect(getCanSaveDictionary(access, dictionary, editedDictionary)).toBe(
      false
    );
  });

  it('refuses a new dictionary', () => {
    expect(getCanSaveDictionary(access, undefined, dictionary)).toBe(false);
  });

  it('accepts shared values in a dictionary of an unlocked locale', () => {
    expect(
      getCanSaveDictionary(
        access,
        { ...dictionary, locale: 'fr' } as Dictionary,
        edit({ link: '/accueil' }, { locale: 'fr' })
      )
    ).toBe(true);
  });
});
