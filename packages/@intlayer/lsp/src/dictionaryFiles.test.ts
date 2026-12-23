import { afterEach, beforeEach, describe, expect, it } from 'bun:test';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { createDictionaryReader } from './dictionaryFiles';

describe('createDictionaryReader', () => {
  let directory = '';

  const writeDictionary = (key: string, title: string): void =>
    writeFileSync(
      join(directory, `${key}.json`),
      JSON.stringify([{ key, content: { title } }])
    );

  beforeEach(() => {
    directory = mkdtempSync(join(tmpdir(), 'intlayer-lsp-dictionaries-'));
  });

  afterEach(() => rmSync(directory, { recursive: true, force: true }));

  it('reads nothing from a missing directory', () => {
    expect(createDictionaryReader()(join(directory, 'missing'))).toEqual({});
  });

  it('parses again only the files that changed', () => {
    writeDictionary('home', 'Home');
    writeDictionary('about', 'About');

    const readDictionaries = createDictionaryReader();
    const first = readDictionaries(directory);

    writeDictionary('home', 'Welcome home');

    const second = readDictionaries(directory);

    expect(second['home']?.[0]?.content).toEqual({ title: 'Welcome home' });
    expect(second['about']).toBe(first['about']!);
  });

  it('keeps the previous content of a file being written', () => {
    writeDictionary('home', 'Home');

    const readDictionaries = createDictionaryReader();
    readDictionaries(directory);

    writeFileSync(join(directory, 'home.json'), '[{ "key": "ho');
    writeFileSync(join(directory, 'new.json'), '[{ "key": "ne');

    const dictionaries = readDictionaries(directory);

    expect(Object.keys(dictionaries)).toEqual(['home']);
    expect(dictionaries['home']?.[0]?.content).toEqual({ title: 'Home' });
  });

  it('forgets the removed files', () => {
    writeDictionary('home', 'Home');

    const readDictionaries = createDictionaryReader();
    readDictionaries(directory);
    rmSync(join(directory, 'home.json'));

    expect(readDictionaries(directory)).toEqual({});
  });
});
