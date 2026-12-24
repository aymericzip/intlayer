import {
  type ContentSyntaxError,
  hasV9ContentNodes,
  v9ToV10Content,
} from '@intlayer/core/messageFormat';
import type { ContentNode } from '@intlayer/types/dictionary';
import { logger } from '@logger';
import { DictionaryModel } from '@schemas/dictionary.schema';
import type { AnyBulkWriteOperation, Types } from 'mongoose';
import type { Dictionary, VersionedContentEl } from '@/types/dictionary.types';

/** Dictionaries read and written per batch. */
const DEFAULT_BATCH_SIZE = 100;

/** Content versions of a dictionary as read from MongoDB, by version name. */
type StoredVersionedContent = Record<string, VersionedContentEl>;

/** Outcome of a migration run. */
export type DictionaryContentSyntaxMigrationResult = {
  /** Dictionaries read. */
  scannedCount: number;
  /** Dictionaries converted to the `$` syntax, history purged. */
  migratedCount: number;
  /** v9 nodes that could not be converted (kept as stored). */
  errorCount: number;
};

/**
 * Versioned content of a dictionary once migrated to the `$` syntax: only the
 * latest version is kept, converted, under its own version name (the next
 * edit keeps numbering after it). `undefined` when no version holds v9 nodes.
 *
 * @example
 * getMigratedVersionedContent({ v1: { content: v9 }, v2: { content: v9 } });
 * // { v2: { content: v10 } }
 */
export const getMigratedVersionedContent = (
  versionedContent: StoredVersionedContent | null | undefined,
  onError?: (error: ContentSyntaxError) => void
): StoredVersionedContent | undefined => {
  const versions = Object.entries(versionedContent ?? {});

  if (!versions.some(([, version]) => hasV9ContentNodes(version?.content))) {
    return undefined;
  }

  const [latestVersionName, latestVersion] = versions[versions.length - 1];

  return {
    [latestVersionName]: {
      ...latestVersion,
      content: v9ToV10Content<ContentNode>(latestVersion.content, { onError }),
    },
  };
};

/**
 * Converts the dictionaries a v9 backend stored to the `$` content syntax and
 * purges their version history (older versions hold the v9 syntax). Runs in
 * batches, without touching `updatedAt`. Idempotent: an empty or already
 * migrated database is only read.
 *
 * @deprecated <=v9 compatibility (v7, v8, v9). Removed once every stored
 * dictionary uses the `$` syntax.
 */
export const migrateDictionaryContentSyntax = async ({
  batchSize = DEFAULT_BATCH_SIZE,
}: {
  batchSize?: number;
} = {}): Promise<DictionaryContentSyntaxMigrationResult> => {
  const result: DictionaryContentSyntaxMigrationResult = {
    scannedCount: 0,
    migratedCount: 0,
    errorCount: 0,
  };
  let operations: AnyBulkWriteOperation<Dictionary>[] = [];

  const flush = async () => {
    if (operations.length === 0) return;

    await DictionaryModel.bulkWrite(operations, { ordered: false });
    result.migratedCount += operations.length;
    operations = [];
  };

  const cursor = DictionaryModel.find({}, { key: 1, content: 1 })
    .lean<{
      _id: Types.ObjectId;
      key: string;
      content?: StoredVersionedContent;
    }>()
    .cursor({ batchSize });

  for await (const dictionary of cursor) {
    result.scannedCount += 1;

    const migratedContent = getMigratedVersionedContent(
      dictionary.content,
      (error) => {
        result.errorCount += 1;
        logger.warn(
          `[content syntax] dictionary "${dictionary.key}" (${String(dictionary._id)}): ${error.message}, kept as stored`
        );
      }
    );

    if (!migratedContent) continue;

    operations.push({
      updateOne: {
        filter: { _id: dictionary._id },
        update: { $set: { content: migratedContent } },
        timestamps: false,
      },
    });

    if (operations.length >= batchSize) await flush();
  }

  await flush();

  if (result.migratedCount > 0) {
    logger.info(
      `[content syntax] ${result.migratedCount}/${result.scannedCount} dictionaries converted to the $ syntax, older versions purged`
    );
  }

  return result;
};
