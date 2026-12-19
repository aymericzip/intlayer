import { afterEach, beforeEach, describe, expect, it } from 'bun:test';
import { mkdir, mkdtemp, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import {
  detectLinguiCatalogPattern,
  detectNextIntlMessagesPattern,
} from './fileSystem';

const REQUEST_FILE_CONTENT = (importPath: string) => `
import { getRequestConfig } from 'next-intl/server';
import { hasLocale } from 'next-intl';
import { routing } from './routing';

export default getRequestConfig(async ({ requestLocale }) => {
  const requested = await requestLocale;
  const locale = hasLocale(routing.locales, requested)
    ? requested
    : routing.defaultLocale;

  return {
    locale,
    messages: (await import(\`${importPath}\`)).default,
  };
});
`;

describe('detectNextIntlMessagesPattern', () => {
  let rootDir: string;

  beforeEach(async () => {
    rootDir = await mkdtemp(join(tmpdir(), 'intlayer-init-'));
  });

  afterEach(async () => {
    await rm(rootDir, { recursive: true, force: true });
  });

  const writeRequestFile = async (relativePath: string, importPath: string) => {
    const absolutePath = join(rootDir, relativePath);
    await mkdir(dirname(absolutePath), { recursive: true });
    await writeFile(absolutePath, REQUEST_FILE_CONTENT(importPath), 'utf8');
  };

  it('derives a flat root-level template from i18n/request.ts', async () => {
    await writeRequestFile('i18n/request.ts', '../messages/${locale}.json');

    const result = await detectNextIntlMessagesPattern(rootDir);

    expect(result).toEqual({
      type: 'flat',
      template: './messages/${locale}.json',
    });
  });

  it('resolves the path relative to a src/i18n/request.ts location', async () => {
    await writeRequestFile(
      'src/i18n/request.ts',
      '../../messages/${locale}.json'
    );

    const result = await detectNextIntlMessagesPattern(rootDir);

    expect(result).toEqual({
      type: 'flat',
      template: './messages/${locale}.json',
    });
  });

  it('classifies a per-namespace import as nested', async () => {
    await writeRequestFile(
      'i18n/request.ts',
      '../messages/${locale}/${key}.json'
    );

    const result = await detectNextIntlMessagesPattern(rootDir);

    expect(result?.type).toBe('nested');
    expect(result?.template).toBe('./messages/${locale}/${key}.json');
  });

  it('returns null for path-alias imports that cannot be resolved', async () => {
    await writeRequestFile('i18n/request.ts', '@/messages/${locale}.json');

    const result = await detectNextIntlMessagesPattern(rootDir);

    expect(result).toBeNull();
  });

  it('returns null when no request file is present', async () => {
    const result = await detectNextIntlMessagesPattern(rootDir);

    expect(result).toBeNull();
  });
});

describe('detectLinguiCatalogPattern', () => {
  let rootDir: string;

  beforeEach(async () => {
    rootDir = await mkdtemp(join(tmpdir(), 'intlayer-init-'));
  });

  afterEach(async () => {
    await rm(rootDir, { recursive: true, force: true });
  });

  const writeCatalog = async (relativePath: string) => {
    const absolutePath = join(rootDir, relativePath);
    await mkdir(dirname(absolutePath), { recursive: true });
    await writeFile(absolutePath, '', 'utf8');
  };

  it('detects .po catalogs and keys the template by the messages filename', async () => {
    await writeCatalog('src/locales/en/messages.po');
    await writeCatalog('src/locales/fr/messages.po');

    const result = await detectLinguiCatalogPattern(rootDir);

    expect(result?.format).toBe('po');
    expect(result?.template).toBe('./src/locales/${locale}/${key}.po');
    expect(result?.locales.sort()).toEqual(['en', 'fr']);
  });

  it('detects .json catalogs when no .po files exist', async () => {
    await writeCatalog('src/locales/en/messages.json');
    await writeCatalog('src/locales/de/messages.json');

    const result = await detectLinguiCatalogPattern(rootDir);

    expect(result?.format).toBe('json');
    expect(result?.template).toBe('./src/locales/${locale}/${key}.json');
  });

  it('prefers .po over .json when both are present (lingui default)', async () => {
    await writeCatalog('src/locales/en/messages.po');
    await writeCatalog('src/locales/en/messages.json');

    const result = await detectLinguiCatalogPattern(rootDir);

    expect(result?.format).toBe('po');
  });

  it('ignores catalogs whose parent directory is not a locale', async () => {
    await writeCatalog('src/data/messages.po');

    const result = await detectLinguiCatalogPattern(rootDir);

    expect(result).toBeNull();
  });

  it('returns null when no catalog is found', async () => {
    const result = await detectLinguiCatalogPattern(rootDir);

    expect(result).toBeNull();
  });
});
