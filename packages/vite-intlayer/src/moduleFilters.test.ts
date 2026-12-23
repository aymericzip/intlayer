import { describe, expect, it } from 'bun:test';
import {
  createDirectoryPattern,
  NODE_MODULES_PATTERN,
  SOURCE_MODULE_PATTERN,
} from './moduleFilters';

describe('createDirectoryPattern', () => {
  it('matches the files under the directories, with or without a query', () => {
    const pattern = createDirectoryPattern(
      ['/app/.intlayer/dictionary', '/app/.intlayer/dynamic_dictionary'],
      '.json'
    );

    expect(pattern.test('/app/.intlayer/dictionary/home.json')).toBe(true);
    expect(
      pattern.test('/app/.intlayer/dynamic_dictionary/json/home/en.json?import')
    ).toBe(true);
    expect(pattern.test('/app/.intlayer/dynamic_dictionary/home.mjs')).toBe(
      false
    );
    // A directory sharing the prefix, and another project's
    expect(pattern.test('/app/.intlayer/dictionary_backup/a.json')).toBe(false);
    expect(pattern.test('/other/app/.intlayer/dictionary/a.json')).toBe(false);
    // `.` is literal
    expect(pattern.test('/app/xintlayer/dictionary/home.json')).toBe(false);
  });

  it('accepts either separator, in the directory and in the module id', () => {
    for (const directory of [
      String.raw`C:\app\.intlayer\dictionary`,
      'C:/app/.intlayer/dictionary',
    ]) {
      const pattern = createDirectoryPattern([directory], '.json');

      expect(pattern.test('C:/app/.intlayer/dictionary/home.json')).toBe(true);
      expect(
        pattern.test(String.raw`C:\app\.intlayer\dictionary\home.json`)
      ).toBe(true);
    }
  });
});

describe('NODE_MODULES_PATTERN', () => {
  it('reads the path, not the query', () => {
    expect(NODE_MODULES_PATTERN.test('/app/node_modules/react/index.js')).toBe(
      true
    );
    expect(NODE_MODULES_PATTERN.test('/app/src/node_modules.ts')).toBe(false);
    expect(
      NODE_MODULES_PATTERN.test('/app/src/a.ts?from=/node_modules/react/')
    ).toBe(false);
  });
});

describe('SOURCE_MODULE_PATTERN', () => {
  it('matches the sources and their framework sub-modules', () => {
    for (const moduleId of [
      '/app/src/a.ts',
      '/app/src/a.mjs',
      '/app/src/A.vue?vue&type=script&setup=true&lang.ts',
      '/app/src/A.svelte',
      '/app/src/a.astro',
    ]) {
      expect(SOURCE_MODULE_PATTERN.test(moduleId)).toBe(true);
    }

    expect(SOURCE_MODULE_PATTERN.test('/app/src/a.css')).toBe(false);
    expect(SOURCE_MODULE_PATTERN.test('/app/src/a.json')).toBe(false);
  });
});
