import { afterAll, beforeAll, describe, expect, it, vi } from 'bun:test';
import mongoose from 'mongoose';

vi.mock('@logger', () => ({
  logger: { info: vi.fn(), warn: vi.fn(), error: vi.fn() },
}));

const { DictionaryModel } = await import('@schemas/dictionary.schema');
const { mapDictionaryToAPI } = await import('@utils/mapper/dictionary');
const { findLatestDictionaries } = await import('./dictionary.service');

/**
 * Runs against a real MongoDB, e.g.
 * `INTLAYER_TEST_MONGODB_URI=mongodb://127.0.0.1:27017 bun test`.
 * Skipped by default.
 */
const testMongoDBUri = process.env.INTLAYER_TEST_MONGODB_URI;

describe.skipIf(!testMongoDBUri)('findLatestDictionaries', () => {
  const projectId = new mongoose.Types.ObjectId();
  const creatorId = new mongoose.Types.ObjectId();
  const versionList = Array.from({ length: 11 }, (_, index) => `v${index + 1}`);

  beforeAll(async () => {
    await mongoose.connect(testMongoDBUri as string, {
      dbName: `intlayer-latest-dictionaries-${Date.now()}`,
    });
    await DictionaryModel.init();
    await DictionaryModel.create({
      key: 'home',
      projectIds: [projectId],
      creatorId,
      content: new Map(
        versionList.map((version) => [
          version,
          { content: { title: { $t: { en: version } } } },
        ])
      ),
    });
    await DictionaryModel.collection.insertOne({
      key: 'without-content',
      projectIds: [projectId],
      content: null,
    });
  });

  afterAll(async () => {
    await mongoose.connection.dropDatabase();
    await mongoose.disconnect();
  });

  it('reads the last version only, and lists the others', async () => {
    const [latest] = await findLatestDictionaries({ key: 'home' });

    // `v10` and `v11` follow `v9`: the versions are not sorted by name
    expect(latest?.versionList).toEqual(versionList);
    expect([...(latest?.dictionary.content?.keys() ?? [])]).toEqual(['v11']);
    expect(mapDictionaryToAPI(latest!.dictionary)).toMatchObject({
      version: 'v11',
      content: { title: { $t: { en: 'v11' } } },
    });
  });

  it('reads a dictionary without content', async () => {
    const [latest] = await findLatestDictionaries({ key: 'without-content' });

    expect(latest?.versionList).toEqual([]);
    expect(mapDictionaryToAPI(latest!.dictionary).content).toBeNull();
  });

  it('reads and sorts the list of a project through an index', async () => {
    const plan = await DictionaryModel.collection
      .find({ projectIds: projectId, environmentId: null })
      .sort({ updatedAt: -1, _id: 1 })
      .explain('queryPlanner');
    const winningPlan = JSON.stringify(plan.queryPlanner.winningPlan);

    expect(winningPlan).toContain('IXSCAN');
    expect(winningPlan).not.toContain('"stage":"SORT"');
  });
});
