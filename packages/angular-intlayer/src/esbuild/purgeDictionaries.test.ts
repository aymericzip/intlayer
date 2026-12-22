import { afterAll, beforeAll, describe, expect, it } from 'bun:test';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { NGX_TRANSLATE_CALLERS } from '@intlayer/config/callers';
import { getConfiguration } from '@intlayer/config/node';
import type { IntlayerConfig } from '@intlayer/types/config';
import {
  createDictionaryPurge,
  getDictionaryFileKind,
} from './purgeDictionaries';

/** Compiled static dictionary with every top-level field in `en`. */
const createStaticDictionary = (key: string, fieldNames: string[]) => ({
  key,
  content: {
    nodeType: 'translation',
    translation: {
      en: Object.fromEntries(fieldNames.map((name) => [name, name])),
    },
  },
});

const HERO_COMPONENT = `
import { Component } from '@angular/core';
import { useIntlayer } from 'angular-intlayer';

@Component({ selector: 'app-hero', template: '<h1>{{ content().title }}</h1>' })
export class Hero {
  protected readonly content = useIntlayer('hero');
}
`;

const COUNTER_COMPONENT = `
import { Component, inject } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';

@Component({ selector: 'app-counter', template: '' })
export class Counter {
  private readonly translate = inject(TranslateService);
  readonly label = () => this.translate.instant('counter.label');
}
`;

describe('createDictionaryPurge', () => {
  let baseDir: string;
  let configuration: IntlayerConfig;

  beforeAll(() => {
    baseDir = mkdtempSync(join(tmpdir(), 'angular-intlayer-purge-'));
    mkdirSync(join(baseDir, 'src'), { recursive: true });
    writeFileSync(join(baseDir, 'package.json'), '{ "name": "purge-test" }');
    writeFileSync(join(baseDir, 'src', 'hero.component.ts'), HERO_COMPONENT);
    writeFileSync(
      join(baseDir, 'src', 'counter.component.ts'),
      COUNTER_COMPONENT
    );

    configuration = getConfiguration({ baseDir });
    mkdirSync(configuration.system.dictionariesDir, { recursive: true });

    for (const [key, fieldNames] of [
      ['hero', ['title', 'unused']],
      ['counter', ['label', 'other']],
      ['untouched', ['a', 'b']],
    ] as const) {
      writeFileSync(
        join(configuration.system.dictionariesDir, `${key}.json`),
        JSON.stringify(createStaticDictionary(key, [...fieldNames]))
      );
    }
  });

  afterAll(() => {
    rmSync(baseDir, { recursive: true, force: true });
  });

  const readFields = (json: string | undefined): string[] =>
    Object.keys(
      (JSON.parse(json ?? '{}') as ReturnType<typeof createStaticDictionary>)
        .content.translation.en
    );

  it('drops the fields no component reads', async () => {
    const dictionaryPurge = createDictionaryPurge(configuration, () => []);

    const heroJson = await dictionaryPurge.purgeDictionaryFile(
      join(configuration.system.dictionariesDir, 'hero.json')
    );

    expect(readFields(heroJson)).toEqual(['title']);
  });

  it('leaves dictionaries without recorded reads and other files alone', async () => {
    const dictionaryPurge = createDictionaryPurge(configuration, () => []);

    expect(
      await dictionaryPurge.purgeDictionaryFile(
        join(configuration.system.dictionariesDir, 'untouched.json')
      )
    ).toBeUndefined();
    expect(
      await dictionaryPurge.purgeDictionaryFile(join(baseDir, 'package.json'))
    ).toBeUndefined();
  });

  it('keeps the dictionaries compat callers read', async () => {
    const compatCallers = NGX_TRANSLATE_CALLERS.map((descriptor) => ({
      ...descriptor,
      translationFunction: 'all' as const,
    }));
    const dictionaryPurge = createDictionaryPurge(configuration, () => [], {
      compatCallers,
    });

    // Read as a whole through `translate.instant`: the file loads as is.
    expect(
      await dictionaryPurge.purgeDictionaryFile(
        join(configuration.system.dictionariesDir, 'counter.json')
      )
    ).toBeUndefined();
  });
});

describe('getDictionaryFileKind', () => {
  const configuration = {
    system: {
      dictionariesDir: '/app/.intlayer/dictionary',
      dynamicDictionariesDir: '/app/.intlayer/dynamic_dictionary',
    },
  } as IntlayerConfig;

  it('tells static and per-locale dictionaries apart', () => {
    expect(
      getDictionaryFileKind(
        '/app/.intlayer/dictionary/hero.json',
        configuration
      )
    ).toBe('static');
    expect(
      getDictionaryFileKind(
        '/app/.intlayer/dynamic_dictionary/json/hero/en.json',
        configuration
      )
    ).toBe('dynamic');
    expect(
      getDictionaryFileKind('/app/src/data.json', configuration)
    ).toBeUndefined();
  });
});
