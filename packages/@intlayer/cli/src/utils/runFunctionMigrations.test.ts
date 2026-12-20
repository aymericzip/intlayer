import { describe, expect, it, vi } from 'bun:test';
import type { IntlayerAPIProxy } from '@intlayer/api';
import type { IntlayerConfig } from '@intlayer/types/config';
import { runFunctionMigrations } from './runFunctionMigrations';

vi.mock('@intlayer/config/logger', async (importOriginal) => ({
  ...(await importOriginal<typeof import('@intlayer/config/logger')>()),
  getAppLogger: () => vi.fn(),
}));

const migration = {
  id: 'journal-1',
  migrationId: '20261215_price',
  kind: 'function',
  table: 'item',
  fromVersion: 1,
  toVersion: 2,
  status: 'pending',
  processed: 0,
  total: 3,
  failures: [],
  createdAt: '',
  updatedAt: '',
} as const;

describe('runFunctionMigrations', () => {
  it('pages through the records, applies up() and ends the migration', async () => {
    const getMigrationRecords = vi
      .fn()
      .mockResolvedValueOnce({
        data: {
          records: [
            { _id: 'a', data: { price: '12,50 €' }, sourceLocale: 'en' },
            { _id: 'b', data: { price: 'broken' }, sourceLocale: 'en' },
          ],
          cursor: 'b',
        },
      })
      .mockResolvedValueOnce({
        data: {
          records: [{ _id: 'c', data: { price: '3 €' }, sourceLocale: 'en' }],
          cursor: null,
        },
      });
    const writeMigrationRecords = vi.fn(async () => ({}));
    const finishMigration = vi.fn(async () => ({
      data: { migration: { ...migration, failures: [] } },
    }));
    const intlayerAPI = {
      database: { getMigrationRecords, writeMigrationRecords, finishMigration },
    } as unknown as IntlayerAPIProxy;
    const up = (record: Record<string, unknown>) => {
      const amount = Number.parseFloat(String(record.price).replace(',', '.'));

      if (Number.isNaN(amount)) throw new Error('Not a price');

      return { price: { amount: Math.round(amount * 100), currency: 'EUR' } };
    };

    const result = await runFunctionMigrations(
      {} as IntlayerConfig,
      intlayerAPI,
      [migration as never],
      new Map([['20261215_price', up]])
    );

    expect(result).toEqual({ isSuccess: true, failedRecordCount: 1 });
    expect(getMigrationRecords).toHaveBeenLastCalledWith(
      { migrationId: 'journal-1' },
      { cursor: 'b' }
    );
    expect(writeMigrationRecords).toHaveBeenNthCalledWith(
      1,
      { migrationId: 'journal-1' },
      {
        records: [
          { _id: 'a', data: { price: { amount: 1250, currency: 'EUR' } } },
        ],
      }
    );
    expect(finishMigration).toHaveBeenCalledWith({ migrationId: 'journal-1' });
  });

  it('fails when the file of a pending migration is missing', async () => {
    const result = await runFunctionMigrations(
      {} as IntlayerConfig,
      { database: {} } as unknown as IntlayerAPIProxy,
      [migration as never],
      new Map()
    );

    expect(result.isSuccess).toBe(false);
  });
});
