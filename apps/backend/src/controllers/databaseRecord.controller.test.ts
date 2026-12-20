import { afterEach, beforeEach, describe, expect, it, vi } from 'bun:test';
import type { Locale } from '@intlayer/types/allLocales';
import { findRecordForWrite } from '@services/database/databaseRecord.service';
import { getTestTableContext } from '@services/database/databaseTestFixtures';
import type { FastifyReply } from 'fastify';
import { Types } from 'mongoose';
import { upsertRecordVariant } from './databaseRecord.controller';

const tableContext = getTestTableContext('post');
const findVariants = vi.fn();
const assertPermission = vi.fn();

vi.mock('@utils/database/databaseRequest', async (importOriginal) => ({
  ...(await importOriginal<typeof import('@utils/database/databaseRequest')>()),
  getDatabaseRequestContext: () => ({
    session: { allowedLocales: null },
    locales: { locales: ['en', 'fr'], defaultLocale: 'en' },
    assertPermission,
    createOperationContext: () => ({ store: { findVariants } }),
  }),
}));

vi.mock(
  '@services/database/databaseRecord.service',
  async (importOriginal) => ({
    ...(await importOriginal<
      typeof import('@services/database/databaseRecord.service')
    >()),
    findRecordForWrite: vi.fn(),
    upsertRecordVariant: vi.fn(async () => {
      throw new Error('stop after the permission check');
    }),
  })
);

/** Upserts a variant holding a French title only, a translation. */
const upsertFrenchVariant = () =>
  upsertRecordVariant(
    {
      params: { table: 'post', recordId: 'record', variantKey: 'b' },
      body: { variant: 'b', data: { title: { fr: 'Bonjour' } } },
    } as never,
    { send: vi.fn(), code: vi.fn().mockReturnThis() } as unknown as FastifyReply
  );

describe('upsertRecordVariant permission', () => {
  beforeEach(() => {
    vi.mocked(findRecordForWrite).mockResolvedValue({
      context: tableContext,
      record: { _id: new Types.ObjectId(), sourceLocale: 'en' as Locale },
    } as never);
  });

  afterEach(() => {
    vi.clearAllMocks();
  });

  it('treats a translation of an existing variant as translation-only', async () => {
    findVariants.mockResolvedValue([{ variantKey: 'b' }]);

    await upsertFrenchVariant();

    expect(assertPermission).toHaveBeenCalledWith(
      'databaseRecord:write',
      expect.objectContaining({ targetTranslationsOnly: true })
    );
  });

  it('never lets a reviewer create a variant (spec §10.2.3, note 4)', async () => {
    findVariants.mockResolvedValue([]);

    await upsertFrenchVariant();

    expect(assertPermission).toHaveBeenCalledWith(
      'databaseRecord:write',
      expect.objectContaining({ targetTranslationsOnly: false })
    );
  });
});
