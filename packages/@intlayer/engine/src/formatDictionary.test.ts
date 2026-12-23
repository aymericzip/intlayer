import { afterEach, beforeEach, describe, expect, it, spyOn } from 'bun:test';
import { html, t } from '@intlayer/core/transpiler';
import type { Dictionary } from '@intlayer/types/dictionary';
import { formatDictionaries, formatDictionary } from './formatDictionary';

describe('formatDictionary', () => {
  it('decodes the entities of html nodes only', () => {
    const { content } = formatDictionary({
      key: 'home',
      content: {
        size: html(t({ en: '240 &times; 240 &lt;br/&gt;' })),
        title: 'A &times; B',
      },
    } as unknown as Dictionary);

    expect(content).toMatchObject({
      size: { $html: { $t: { en: '240 × 240 &lt;br/&gt;' } } },
      title: 'A &times; B',
    });
  });

  it('decodes the html nodes created from another format', () => {
    const dictionary = formatDictionary({
      key: 'home',
      format: 'i18next',
      content: { size: '<b>240 &times; 240</b>' },
    } as unknown as Dictionary);

    expect(dictionary).toMatchObject({
      format: 'intlayer',
      content: {
        size: {
          $html: '<b>240 × 240</b>',
        },
      },
    });
  });
  it('completes the nodes written as data with their computed attributes', () => {
    const { content } = formatDictionary({
      key: 'home',
      filePath: 'src/home.content.json',
      content: {
        greeting: { $insert: 'Hi {{name}}' },
        bold: { $html: '<b>x</b>' },
      },
    } as unknown as Dictionary);

    expect(content).toEqual({
      greeting: { $insert: 'Hi {{name}}', $fields: ['name'] },
      bold: { $html: '<b>x</b>', $tags: { b: true } },
    });
  });
});

describe('content syntax validation', () => {
  let errorSpy: ReturnType<typeof spyOn>;

  beforeEach(() => {
    errorSpy = spyOn(console, 'error').mockImplementation(() => {});
  });

  afterEach(() => {
    errorSpy.mockRestore();
  });

  const getLoggedErrors = (): string =>
    errorSpy.mock.calls.map((call: unknown[]) => call.join(' ')).join('\n');

  it('refuses a v9 node, naming the content path, the file and the upgrade command', async () => {
    const dictionaries = await formatDictionaries([
      {
        key: 'legacy',
        filePath: 'src/legacy.content.json',
        content: {
          title: { nodeType: 'translation', translation: { en: 'Hi' } },
        },
      },
      { key: 'home', content: { title: { $t: { en: 'Hi' } } } },
    ] as unknown as Dictionary[]);

    // The other dictionaries are still built
    expect(dictionaries.map(({ key }) => key)).toEqual(['home']);
    expect(getLoggedErrors()).toContain('content.title');
    expect(getLoggedErrors()).toContain('src/legacy.content.json');
    expect(getLoggedErrors()).toContain('npx intlayer upgrade');
  });

  it.each([
    [
      'an unknown $ key',
      { title: { $translation: { en: 'Hi' } } },
      'content.title',
    ],
    [
      'a node key next to a field',
      { title: { $t: { en: 'Hi' }, subtitle: 'x' } },
      'content.title',
    ],
    ['two node keys', { title: { $t: {}, $md: '# x' } }, 'content.title'],
    [
      'an attribute without its node',
      { count: { $variable: 'n' } },
      'content.count',
    ],
    [
      'an attribute on the wrong node',
      { title: { $t: {}, $variable: 'n' } },
      'content.title',
    ],
  ])('refuses %s', async (_label, content, path) => {
    const dictionaries = await formatDictionaries([
      { key: 'home', content } as unknown as Dictionary,
    ]);

    expect(dictionaries).toEqual([]);
    expect(getLoggedErrors()).toContain(path);
  });

  it('accepts escaped fields', async () => {
    const dictionaries = await formatDictionaries([
      { key: 'home', content: { $$price: '10' } } as unknown as Dictionary,
    ]);

    expect(dictionaries).toHaveLength(1);
    expect(errorSpy).not.toHaveBeenCalled();
  });

  it('logs the errors of a single dictionary and returns it', () => {
    const dictionary = formatDictionary({
      key: 'home',
      content: { title: { $unknown: 'x' } },
    } as unknown as Dictionary);

    expect(dictionary.key).toBe('home');
    expect(getLoggedErrors()).toContain('$unknown');
  });
});
