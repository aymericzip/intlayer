import { createHash, randomUUID } from 'node:crypto';
import { existsSync, readFileSync, renameSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import {
  extractTranslatableContent,
  reinsertTranslatedContent,
} from './extractTranslatableContent';

export type SourceChange = { path: (string | number)[]; value: string };
type Journal = Record<string, Record<string, string>>;

const valueAt = (content: unknown, path: SourceChange['path']) =>
  path.reduce<unknown>(
    (value, key) =>
      value && typeof value === 'object' && Object.hasOwn(value, key)
        ? (value as Record<string, unknown>)[key]
        : undefined,
    content
  );

/** Track the original strings, before placeholders or secrets are masked. */
export const createFillJournal = (baseDir: string) => {
  const filePath = join(baseDir, 'intlayer.journal.json');
  const previous = existsSync(filePath) ? readFileSync(filePath, 'utf8') : '{}';
  const journal: Journal = JSON.parse(previous);
  if (!journal || typeof journal !== 'object' || Array.isArray(journal)) {
    throw new Error(`Invalid fill journal: ${filePath}`);
  }

  const track = (localId: string, sourceLocale: string, source: unknown) => {
    const entries = extractTranslatableContent(source).extractedContent.map(
      ({ path }) => {
        const value = valueAt(source, path) as string;
        return {
          path,
          value,
          key: JSON.stringify(path),
          hash: createHash('sha256').update(value).digest('hex'),
        };
      }
    );
    const hashes = Object.fromEntries(
      entries.map(({ key, hash }) => [key, hash])
    );

    return (targetLocale: string): SourceChange[] => {
      const scope = JSON.stringify([localId, sourceLocale, targetLocale]);
      const baseline = journal[scope];
      journal[scope] = hashes;
      if (!baseline) return [];
      return entries
        .filter(
          ({ key, hash }) =>
            baseline[key] !== undefined && baseline[key] !== hash
        )
        .map(({ path, value }) => ({ path, value }));
    };
  };

  // Publish only after the corresponding dictionary writes have succeeded.
  const save = () => {
    const sorted = Object.fromEntries(
      Object.keys(journal)
        .sort()
        .map((key) => [key, journal[key]])
    );
    const next = `${JSON.stringify(sorted, null, 2)}\n`;
    if (next === previous) return;
    const temporary = `${filePath}.${randomUUID()}.tmp`;
    writeFileSync(temporary, next);
    renameSync(temporary, filePath);
  };

  return { track, save };
};

export type FillJournal = ReturnType<typeof createFillJournal>;

/** Missing paths already go through the normal fill pipeline. Keep array indices
 * for existing entries without sending their unchanged siblings for translation. */
export const existingChanges = (changes: SourceChange[], target: unknown) =>
  changes.filter(({ path }) => typeof valueAt(target, path) === 'string');

export const applyChanges = (
  target: unknown,
  changes: SourceChange[],
  values: string[]
) => {
  if (changes.length !== values.length)
    throw new Error('Incomplete source translations');
  if (changes[0]?.path.length === 0) return values[0];
  return reinsertTranslatedContent(
    target,
    changes.map((change, index) => ({ ...change, index })),
    values
  );
};
