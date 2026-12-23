import {
  afterAll,
  beforeAll,
  beforeEach,
  describe,
  expect,
  it,
} from 'bun:test';
import { DictionaryModel } from '@schemas/dictionary.schema';
import mongoose from 'mongoose';
import {
  getMigratedVersionedContent,
  migrateDictionaryContentSyntax,
} from './dictionaryContentSyntaxMigration.service';

const v9Content = {
  title: { nodeType: 'translation', translation: { en: 'Hi', fr: 'Salut' } },
  count: { nodeType: 'plural', plural: { other: 'Items' }, variable: 'n' },
  $price: '10',
};

const v10Content = {
  title: { $t: { en: 'Hi', fr: 'Salut' } },
  count: { $plural: { other: 'Items' }, $variable: 'n' },
  $$price: '10',
};

describe('getMigratedVersionedContent', () => {
  it('keeps only the latest version, converted', () => {
    expect(
      getMigratedVersionedContent({
        v1: { content: v9Content as never },
        v2: { name: 'latest', content: v9Content as never },
      })
    ).toEqual({ v2: { name: 'latest', content: v10Content as never } });
  });

  it('purges the history when only an older version is v9', () => {
    expect(
      getMigratedVersionedContent({
        v1: { content: v9Content as never },
        v2: { content: v10Content as never },
      })
    ).toEqual({ v2: { content: v10Content as never } });
  });

  it('leaves migrated and empty dictionaries alone', () => {
    expect(
      getMigratedVersionedContent({
        v1: { content: v10Content as never },
        v2: { content: v10Content as never },
      })
    ).toBeUndefined();
    expect(getMigratedVersionedContent({})).toBeUndefined();
    expect(getMigratedVersionedContent(null)).toBeUndefined();
  });

  it('reports the nodes it cannot convert', () => {
    const errors: string[] = [];

    getMigratedVersionedContent(
      { v1: { content: { a: { nodeType: 'translation' } } as never } },
      (error) => errors.push(error.path)
    );

    expect(errors).toEqual(['content.a']);
  });
});

/**
 * Runs against a real MongoDB (`$`-prefixed keys in a Mixed field), e.g.
 * `INTLAYER_TEST_MONGODB_URI=mongodb://127.0.0.1:27017 bun test`.
 * The repository has no MongoDB test server, so it is skipped by default.
 */
const testMongoDBUri = process.env.INTLAYER_TEST_MONGODB_URI;

describe.skipIf(!testMongoDBUri)('dictionary content in MongoDB', () => {
  const projectId = new mongoose.Types.ObjectId();
  const creatorId = new mongoose.Types.ObjectId();

  const createDictionary = (key: string, versions: [string, unknown][]) =>
    DictionaryModel.create({
      key,
      projectIds: [projectId],
      creatorId,
      content: new Map(
        versions.map(([version, content]) => [version, { content }])
      ),
    });

  const readContent = async (key: string) => {
    const dictionary = await DictionaryModel.findOne({ key }).lean();

    return Object.fromEntries(
      Object.entries(
        (dictionary?.content ?? {}) as Record<string, { content: unknown }>
      ).map(([version, { content }]) => [version, content])
    );
  };

  beforeAll(async () => {
    await mongoose.connect(testMongoDBUri as string, {
      dbName: `intlayer-content-syntax-${Date.now()}`,
    });
  });

  afterAll(async () => {
    await mongoose.connection.dropDatabase();
    await mongoose.disconnect();
  });

  beforeEach(async () => {
    await DictionaryModel.deleteMany({});
  });

  it('stores, updates, reads and queries $ keys', async () => {
    const dictionary = await createDictionary('home', [['v1', v10Content]]);

    expect(await readContent('home')).toEqual({ v1: v10Content });

    // Plain update (wrapped in $set), as `updateDictionaryById` sends it
    await DictionaryModel.updateOne(
      { _id: dictionary._id },
      {
        content: new Map([
          ['v1', { content: v10Content }],
          ['v2', { content: { title: { $t: { en: 'Hello' } } } }],
        ]),
      }
    );
    // Dotted $set into the Mixed content
    await DictionaryModel.updateOne(
      { _id: dictionary._id },
      { $set: { 'content.v2.content.body': { $md: '# Body' } } }
    );

    expect(await readContent('home')).toEqual({
      v1: v10Content,
      v2: { title: { $t: { en: 'Hello' } }, body: { $md: '# Body' } },
    });
    expect(
      await DictionaryModel.countDocuments({
        'content.v2.content.title.$t.en': 'Hello',
      })
    ).toBe(1);

    // Hydrated document, as the services read it
    const hydrated = await DictionaryModel.findById(dictionary._id);
    expect(hydrated?.content.get('v1')?.content).toEqual(v10Content as never);
  });

  it('converts v9 dictionaries once and purges their history', async () => {
    await createDictionary('legacy', [
      ['v1', v9Content],
      ['v2', v9Content],
    ]);
    await createDictionary('migrated', [['v1', v10Content]]);

    const firstRun = await migrateDictionaryContentSyntax({ batchSize: 1 });
    const secondRun = await migrateDictionaryContentSyntax();

    expect(firstRun).toEqual({
      scannedCount: 2,
      migratedCount: 1,
      errorCount: 0,
    });
    expect(secondRun).toEqual({
      scannedCount: 2,
      migratedCount: 0,
      errorCount: 0,
    });
    expect(await readContent('legacy')).toEqual({ v2: v10Content });
    expect(await readContent('migrated')).toEqual({ v1: v10Content });
  });

  it('does nothing on an empty database', async () => {
    expect(await migrateDictionaryContentSyntax()).toEqual({
      scannedCount: 0,
      migratedCount: 0,
      errorCount: 0,
    });
  });
});
