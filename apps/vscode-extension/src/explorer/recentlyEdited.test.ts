import { afterAll, beforeAll, describe, expect, it } from 'bun:test';
import { mkdtemp, rm, utimes, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { findRecentlyEdited, formatEditedAt } from './recentlyEdited';

const MINUTE = 60 * 1000;
const HOUR = 60 * MINUTE;
const DAY = 24 * HOUR;

describe('findRecentlyEdited', () => {
  let projectDir: string;

  const writeContentFile = async (
    fileName: string,
    editedAt: Date
  ): Promise<void> => {
    const filePath = join(projectDir, fileName);

    await writeFile(filePath, '');
    await utimes(filePath, editedAt, editedAt);
  };

  beforeAll(async () => {
    projectDir = await mkdtemp(join(tmpdir(), 'intlayer-recently-edited-'));

    await writeContentFile('old.content.ts', new Date('2026-01-01'));
    await writeContentFile('recent.content.ts', new Date('2026-01-03'));
    await writeContentFile('older.content.ts', new Date('2025-01-01'));
    await writeContentFile('latest.content.ts', new Date('2026-01-04'));
  });

  afterAll(() => rm(projectDir, { recursive: true, force: true }));

  it('lists the latest change first, whichever file it is in', async () => {
    const recentDictionaries = await findRecentlyEdited([
      { key: 'old', projectDir, filePaths: ['old.content.ts'] },
      { key: 'recent', projectDir, filePaths: ['recent.content.ts'] },
      {
        key: 'split',
        projectDir,
        filePaths: ['older.content.ts', 'latest.content.ts'],
      },
    ]);

    expect(recentDictionaries.map(({ node }) => node.key)).toEqual([
      'split',
      'recent',
      'old',
    ]);
    expect(recentDictionaries[0]?.editedAt).toBe(Date.parse('2026-01-04'));
  });

  it('leaves out remote dictionaries and deleted files', async () => {
    expect(
      await findRecentlyEdited([
        { projectDir, filePaths: [] },
        { projectDir, filePaths: ['deleted.content.ts'] },
      ])
    ).toEqual([]);
  });

  it('limits the list', async () => {
    const nodes = Array.from({ length: 30 }, () => ({
      projectDir,
      filePaths: ['old.content.ts'],
    }));

    expect(await findRecentlyEdited(nodes)).toHaveLength(20);
  });
});

describe('formatEditedAt', () => {
  const now = Date.parse('2026-06-01T12:00:00Z');

  it.each([
    [0, 'just now'],
    [-MINUTE, 'just now'],
    [59 * 1000, 'just now'],
    [MINUTE, '1 minute ago'],
    [90 * MINUTE, '1 hour ago'],
    [47 * HOUR, '1 day ago'],
    [65 * DAY, '2 months ago'],
    [800 * DAY, '2 years ago'],
  ])('formats %d ms', (elapsedTime, expected) => {
    expect(formatEditedAt(now - elapsedTime, now)).toBe(expected);
  });
});
