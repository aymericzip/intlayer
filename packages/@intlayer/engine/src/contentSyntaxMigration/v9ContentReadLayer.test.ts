import { afterEach, beforeEach, describe, expect, it, spyOn } from 'bun:test';
import {
  clearV9ContentFilePaths,
  getV9ContentFilePaths,
  readV9Content,
  warnV9ContentFiles,
} from './v9ContentReadLayer';

describe('v9 read layer', () => {
  let warnSpy: ReturnType<typeof spyOn>;

  beforeEach(() => {
    clearV9ContentFilePaths();
    warnSpy = spyOn(console, 'warn').mockImplementation(() => {});
  });

  afterEach(() => {
    warnSpy.mockRestore();
  });

  it('converts a v9 content in memory and records its file', () => {
    const content: unknown = readV9Content(
      {
        title: { nodeType: 'translation', translation: { en: 'Hi' } },
        greeting: {
          nodeType: 'insertion',
          insertion: 'Hi {{name}}',
          fields: ['name'],
        },
      },
      'src/home.content.json'
    );

    expect(content).toEqual({
      title: { $t: { en: 'Hi' } },
      // Kept in memory: the build reads them
      greeting: { $insert: 'Hi {{name}}', $fields: ['name'] },
    });
    expect(getV9ContentFilePaths()).toEqual(['src/home.content.json']);
  });

  it('returns a v10 content as is', () => {
    const content = { title: { $t: { en: 'Hi' } } };

    expect(readV9Content(content, 'src/home.content.json')).toBe(content);
    expect(getV9ContentFilePaths()).toEqual([]);
  });

  it('warns once per file, with the upgrade command', () => {
    readV9Content(
      { a: { nodeType: 'translation', translation: {} } },
      'src/a.content.json'
    );
    readV9Content(
      { b: { nodeType: 'translation', translation: {} } },
      'src/b.content.json'
    );

    warnV9ContentFiles();
    warnV9ContentFiles();

    const warnings = warnSpy.mock.calls
      .map((call: unknown[]) => call.join(' '))
      .join('\n');

    expect(warnings).toContain('2 files still use the v9 content format');
    expect(warnings).toContain('npx intlayer upgrade');
    expect(warnings.match(/still use/g)).toHaveLength(1);
  });
});
