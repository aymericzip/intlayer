import { describe, expect, it } from 'bun:test';
import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import * as builtConfiguration from '@intlayer/config/built';
import { configuration } from './index';

describe('intlayer entry point', () => {
  it('only imports names the built configuration exports', async () => {
    const source = await readFile(join(__dirname, 'index.ts'), 'utf8');
    const [, importedNames = ''] =
      source.match(/import \{([^}]*)\} from '@intlayer\/config\/built'/) ?? [];
    const names = importedNames
      .replace(/\/\*[\s\S]*?\*\//g, '')
      .split(',')
      .map((name) => name.trim())
      .filter(Boolean);

    // A missing export is `undefined` here, but fails the build of an app
    expect(names.length).toBeGreaterThan(0);
    expect(Object.keys(builtConfiguration)).toEqual(
      expect.arrayContaining(names)
    );
  });

  it('exposes no undefined field in `configuration`', () => {
    expect(Object.values(configuration)).not.toContain(undefined);
  });
});
