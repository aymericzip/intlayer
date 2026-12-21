import { describe, expect, it } from 'bun:test';
import type { IntlayerConfig } from '@intlayer/types/config';
import type { Dictionary } from '@intlayer/types/dictionary';
import { resolveContentRules } from '../contentRules/resolveContentRules';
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

  it('gives a file the format of its content rule', async () => {
    const configuration = {
      ...getConfiguration('i18next'),
      system: { baseDir: '/project' },
      internationalization: { locales: ['en'], defaultLocale: 'en' },
      content: {
        rules: [
          { content: '/src/**/*.content.json', format: 'next-intl' },
          { content: '/docs/**/*.content.json' },
        ],
      },
    } as unknown as IntlayerConfig;
    const formattedDictionaries = formatLocalDictionaries(
      {
        'src/home.content.json': dictionary,
        'src/about.content.json': { ...dictionary, format: 'vue-i18n' },
        'docs/home.content.json': dictionary,
      },
      configuration,
      await resolveContentRules(configuration)
    );

    expect(formattedDictionaries.map(({ format }) => format)).toEqual([
      'icu',
      'vue-i18n',
      'i18next',
    ]);
  });

  it('leaves the format unset without a project default', () => {
    const [formatted] = formatLocalDictionaries(
      { 'locales/en/home.json': dictionary },
      getConfiguration()
    );

    expect(formatted?.format).toBeUndefined();
  });
});
