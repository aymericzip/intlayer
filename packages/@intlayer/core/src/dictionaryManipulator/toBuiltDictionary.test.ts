import { describe, expect, it } from 'bun:test';
import type {
  Dictionary,
  QualifiedDictionaryGroup,
} from '@intlayer/types/dictionary';
import { t } from '../transpiler';
import { toBuiltDictionary, toBuiltDictionaryChunk } from './toBuiltDictionary';

const content = t({ en: { title: 'Hello' }, fr: { title: 'Bonjour' } });

const authoredDictionary = {
  key: 'home',
  content,
  localId: 'home::local::src/home.content.ts',
  filePath: 'src/home.content.ts',
  componentFilePath: 'src/Home.tsx',
  location: 'local',
  title: 'Home page',
  description: 'Content of the home page',
  tags: ['landing'],
  fill: true,
  priority: 1,
  importMode: 'dynamic',
} satisfies Dictionary;

describe('toBuiltDictionary', () => {
  it('drops the authoring metadata of a single-source dictionary', () => {
    expect<unknown>(toBuiltDictionary(authoredDictionary)).toEqual({
      key: 'home',
      content,
      importMode: 'dynamic',
      localIds: ['home::local::src/home.content.ts'],
    });
  });

  it('keeps the localIds and metadata of a merged dictionary', () => {
    const mergedDictionary = {
      key: 'home',
      content,
      metadata: { title: 'Home' },
      localIds: ['home::local::src/a.content.ts', 'home::remote::65f1c0a2'],
    } satisfies Dictionary;

    expect(toBuiltDictionary(mergedDictionary)).toEqual(mergedDictionary);
  });

  it('keeps the qualifier types of a qualified group', () => {
    const group = {
      key: 'faq',
      qualifierTypes: ['item'],
      content: { '1': content },
      localIds: ['faq::local::src/faq.content.ts'],
      revision: 'abc',
    } satisfies QualifiedDictionaryGroup;

    expect(toBuiltDictionary(group)).toEqual(group);
  });

  it('omits undefined fields', () => {
    expect(
      Object.keys(
        toBuiltDictionary({ key: 'home', content, metadata: undefined })
      )
    ).toEqual(['key', 'content']);
  });
});

describe('toBuiltDictionaryChunk', () => {
  it('keeps only the fields read by the runtime', () => {
    expect<unknown>(
      toBuiltDictionaryChunk({
        ...authoredDictionary,
        content: { title: 'Bonjour' },
        locale: 'fr',
        localIds: ['home::local::src/home.content.ts'],
        revision: 'abc',
      })
    ).toEqual({
      key: 'home',
      content: { title: 'Bonjour' },
      locale: 'fr',
      revision: 'abc',
    });
  });
});
