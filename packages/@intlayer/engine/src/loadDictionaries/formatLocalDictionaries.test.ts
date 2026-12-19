import type { IntlayerConfig } from '@intlayer/types/config';
import type { Dictionary } from '@intlayer/types/dictionary';
import { describe, expect, it } from 'vitest';
import { formatLocalDictionaries } from './loadContentDeclaration';

const getConfiguration = (format?: Dictionary['format']) =>
  ({ dictionary: { format } }) as unknown as IntlayerConfig;

const dictionary = { key: 'home', content: { title: 'Hello' } } as Dictionary;

describe('formatLocalDictionaries', () => {
  it('gives a file the default message format of the project', () => {
    const [formatted] = formatLocalDictionaries(
      { 'locales/en/home.json': dictionary },
      getConfiguration('i18next')
    );

    expect(formatted?.format).toBe('i18next');
  });

  it('keeps the format a file sets itself', () => {
    const [formatted] = formatLocalDictionaries(
      { 'locales/en/home.json': { ...dictionary, format: 'icu' } },
      getConfiguration('i18next')
    );

    expect(formatted?.format).toBe('icu');
  });

  it('leaves the format unset without a project default', () => {
    const [formatted] = formatLocalDictionaries(
      { 'locales/en/home.json': dictionary },
      getConfiguration()
    );

    expect(formatted?.format).toBeUndefined();
  });
});
