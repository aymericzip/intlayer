import { afterAll, beforeAll, describe, expect, it, vi } from 'bun:test';
import mongoose from 'mongoose';

const warn = vi.fn();

vi.mock('@logger', () => ({
  logger: { info: vi.fn(), warn, error: vi.fn() },
}));

const { ensureModelIndexes } = await import('./ensureModelIndexes');

const conflict = Object.assign(new Error('different name'), { code: 85 });

const createModel = (error: Error, missingIndexes: object[]) => ({
  modelName: 'Example',
  init: () => Promise.reject(error),
  diffIndexes: async () => ({ toCreate: missingIndexes }),
});

describe('ensureModelIndexes', () => {
  it('accepts an equivalent index with another name', async () => {
    await ensureModelIndexes(createModel(conflict, []));

    expect(warn).toHaveBeenCalledTimes(1);
  });

  it('fails when an index has no equivalent', () => {
    expect(
      ensureModelIndexes(createModel(conflict, [{ key: 1 }]))
    ).rejects.toBe(conflict);
  });

  it('fails on any other error', () => {
    const duplicateKey = Object.assign(new Error('duplicate'), { code: 11000 });

    expect(ensureModelIndexes(createModel(duplicateKey, []))).rejects.toBe(
      duplicateKey
    );
  });
});

/** See `latestDictionaries.test.ts`: skipped without a real MongoDB. */
const testMongoDBUri = process.env.INTLAYER_TEST_MONGODB_URI;

describe.skipIf(!testMongoDBUri)('ensureModelIndexes on MongoDB', () => {
  const connection = mongoose.createConnection();

  const createIndexedModel = (name: string) => {
    const schema = new mongoose.Schema({
      first: Number,
      second: Number,
      date: Date,
    });
    schema.index({ first: 1 });
    schema.index({ date: 1 }, { expireAfterSeconds: 60 });
    schema.index({ second: 1 });

    return connection.model(name, schema, name);
  };

  beforeAll(async () => {
    await connection.openUri(testMongoDBUri as string, {
      dbName: `intlayer-model-indexes-${Date.now()}`,
    });
  });

  afterAll(async () => {
    await connection.dropDatabase();
    await connection.close();
  });

  it('keeps the index created by hand and builds the others', async () => {
    await connection
      .collection('renamed')
      .createIndex({ first: 1 }, { name: 'by_hand' });

    const model = createIndexedModel('renamed');
    await ensureModelIndexes(model);

    const names = (await model.listIndexes()).map(({ name }) => name);
    expect(names.sort()).toEqual(['_id_', 'by_hand', 'date_1', 'second_1']);
  });

  it('fails when the options of the index created by hand differ', async () => {
    await connection
      .collection('different')
      .createIndex({ date: 1 }, { name: 'by_hand' });

    expect(
      ensureModelIndexes(createIndexedModel('different'))
    ).rejects.toThrow();
  });
});
