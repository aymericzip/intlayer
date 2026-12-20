import { beforeEach, describe, expect, it, vi } from 'bun:test';
import type { IntlayerAPIProxy } from '@intlayer/api';
import { removeColor } from '@intlayer/config/logger';
import type { IntlayerConfig } from '@intlayer/types/config';
import { hasDatabaseTables, pushDatabaseSchemas } from './pushDatabaseSchemas';

const { appLoggerMock, prepareDatabaseTablesMock } = vi.hoisted(() => ({
  appLoggerMock: vi.fn(),
  prepareDatabaseTablesMock: vi.fn(),
}));

vi.mock('@intlayer/config/logger', async (importOriginal) => ({
  ...(await importOriginal<typeof import('@intlayer/config/logger')>()),
  getAppLogger: () => appLoggerMock,
}));

vi.mock('./loadDatabaseMigrations', () => ({
  loadDatabaseMigrations: async () => ({ migrations: [], skipped: [] }),
}));

vi.mock('@intlayer/db/schema', () => ({
  prepareDatabaseTables: prepareDatabaseTablesMock,
  hasSchemaErrors: (issues: { severity: string }[]) =>
    issues.some((issue) => issue.severity === 'error'),
}));

const configuration = {
  database: { tables: { post: {} } },
} as unknown as IntlayerConfig;

const postTable = { name: 'post', hash: 'post-hash' };

/** API client with the given `database.pushSchemas`. */
const createAPI = (pushSchemas: ReturnType<typeof vi.fn>) =>
  ({ database: { pushSchemas } }) as unknown as IntlayerAPIProxy;

/** Every logged message, without colors, one string per call. */
const getLoggedText = (): string[] =>
  appLoggerMock.mock.calls.map(([content]) =>
    removeColor(Array.isArray(content) ? content.join(' ') : String(content))
  );

describe('hasDatabaseTables', () => {
  it('is true when database.tables is declared, even empty', () => {
    expect(hasDatabaseTables(configuration)).toBe(true);
    expect(
      hasDatabaseTables({
        database: { tables: {} },
      } as unknown as IntlayerConfig)
    ).toBe(true);
  });

  it('is false without database.tables', () => {
    expect(hasDatabaseTables({} as IntlayerConfig)).toBe(false);
    expect(
      hasDatabaseTables({ database: {} } as unknown as IntlayerConfig)
    ).toBe(false);
  });
});

describe('pushDatabaseSchemas', () => {
  beforeEach(() => {
    appLoggerMock.mockReset();
    prepareDatabaseTablesMock.mockReset();
    prepareDatabaseTablesMock.mockResolvedValue({
      tables: [postTable],
      auth: [],
      issues: [],
    });
  });

  it('sends the serialized tables and logs the diff', async () => {
    const pushSchemas = vi.fn().mockResolvedValue({
      data: {
        applied: true,
        reports: [
          {
            table: 'post',
            classification: 'compatible',
            changes: [
              {
                kind: 'fieldAdded',
                path: 'subtitle',
                compatibility: 'compatible',
                message: 'Optional field added',
              },
            ],
          },
        ],
      },
    });

    const isPushed = await pushDatabaseSchemas(
      configuration,
      createAPI(pushSchemas)
    );

    expect(isPushed).toBe(true);
    expect(prepareDatabaseTablesMock).toHaveBeenCalledWith(configuration);
    expect(pushSchemas).toHaveBeenCalledWith({
      tables: [postTable],
      dryRun: false,
      force: false,
    });
    expect(getLoggedText()).toEqual([
      'Database tables:\n- post compatible\n    subtitle: Optional field added',
      'Database tables pushed successfully',
    ]);
  });

  it('sends nothing when a table has an error', async () => {
    prepareDatabaseTablesMock.mockResolvedValue({
      tables: [],
      auth: [],
      issues: [
        {
          severity: 'error',
          code: 'TRANSLATABLE_NOT_STRING',
          table: 'post',
          path: 'title',
          message: 'translatable() applies to string fields only.',
        },
      ],
    });
    const pushSchemas = vi.fn();

    const isPushed = await pushDatabaseSchemas(
      configuration,
      createAPI(pushSchemas)
    );

    expect(isPushed).toBe(false);
    expect(pushSchemas).not.toHaveBeenCalled();
    expect(appLoggerMock).toHaveBeenCalledWith(
      [expect.stringContaining('post.title'), expect.any(String)],
      { level: 'error' }
    );
  });

  it('passes dryRun and force, and a dry run succeeds without applying', async () => {
    const pushSchemas = vi.fn().mockResolvedValue({
      data: { applied: false, reports: [] },
    });

    const isPushed = await pushDatabaseSchemas(
      configuration,
      createAPI(pushSchemas),
      { dryRun: true, force: true }
    );

    expect(isPushed).toBe(true);
    expect(pushSchemas).toHaveBeenCalledWith(
      expect.objectContaining({ dryRun: true, force: true })
    );
    expect(getLoggedText()).toContain('Dry run: no table was changed.');
  });

  it('fails when the backend blocks an incompatible change', async () => {
    const pushSchemas = vi.fn().mockResolvedValue({
      data: {
        applied: false,
        reports: [
          {
            table: 'post',
            classification: 'incompatible',
            changes: [],
            invalidRecordCount: 3,
          },
        ],
      },
    });

    const isPushed = await pushDatabaseSchemas(
      configuration,
      createAPI(pushSchemas)
    );

    expect(isPushed).toBe(false);
    expect(getLoggedText()[0]).toBe(
      'Database tables:\n- post incompatible (3 invalid records)'
    );
    expect(getLoggedText()[1]).toContain('--force');
  });

  it('fails and logs the backend error', async () => {
    const pushSchemas = vi
      .fn()
      .mockRejectedValue(new Error('Permission denied'));

    const isPushed = await pushDatabaseSchemas(
      configuration,
      createAPI(pushSchemas)
    );

    expect(isPushed).toBe(false);
    expect(getLoggedText()).toEqual([
      'Error pushing the database tables: Permission denied',
    ]);
  });
});
