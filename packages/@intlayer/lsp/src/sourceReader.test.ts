import { afterAll, beforeAll, describe, expect, it } from 'bun:test';
import { mkdtemp, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { createSourceReader } from './sourceReader';

describe('createSourceReader', () => {
  let directory = '';
  let filePath = '';

  beforeAll(async () => {
    directory = await mkdtemp(join(tmpdir(), 'intlayer-lsp-'));
    filePath = join(directory, 'Page (1).tsx');
    await writeFile(filePath, 'saved;');
  });

  afterAll(() => rm(directory, { recursive: true, force: true }));

  const createReader = (openText?: string) =>
    createSourceReader(
      openText === undefined
        ? []
        : [{ uri: pathToFileURL(filePath).href, getText: () => openText }]
    );

  it('reads the disk, and null for a missing file', async () => {
    const reader = createReader();

    expect(await reader.readSource(filePath)).toBe('saved;');
    expect(await reader.readText(join(directory, 'missing.ts'))).toBeNull();
  });

  it('leaves out the byte order mark, which editors do not count', async () => {
    const markedFilePath = join(directory, 'marked.ts');
    await writeFile(markedFilePath, '\uFEFFsaved;');

    expect(await createReader().readText(markedFilePath)).toBe('saved;');
  });

  it('prefers the unsaved buffer', async () => {
    expect(await createReader('edited;').readSource(filePath)).toBe('edited;');
  });

  it('analyses the saved text while the buffer does not parse', async () => {
    const reader = createReader('edited(');

    expect(await reader.readSource(filePath)).toBe('saved;');
    expect(await reader.readText(filePath)).toBe('edited(');
  });
});
