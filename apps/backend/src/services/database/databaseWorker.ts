import { logger } from '@logger';
import { runTableMigrations } from './databaseMigration.service';
import { loadScopeContext } from './databaseScope';
import {
  type DatabaseWork,
  setDatabaseWorkProcessor,
  startDatabaseWorkWorker,
} from './databaseWorkQueue';
import {
  processAutoFill,
  processRecordTranslationJob,
} from './recordTranslationWorker';

/**
 * Runs one piece of background work of Intlayer Database.
 *
 * @param work - Work as queued.
 */
export const processDatabaseWork = async (
  work: DatabaseWork
): Promise<void> => {
  switch (work.kind) {
    case 'translate':
      await processRecordTranslationJob(work.jobId);
      return;
    case 'autoFill':
      await processAutoFill(work);
      return;
    case 'migrateTable': {
      const { scope, locales } = await loadScopeContext(
        work.projectId,
        work.environmentId
      );

      await runTableMigrations(scope, work.table, locales);
      return;
    }
  }
};

/**
 * Registers the processor of the database work and, with Redis, starts the
 * BullMQ worker of this instance. Called once at startup.
 */
export const startDatabaseWorker = (): void => {
  setDatabaseWorkProcessor(processDatabaseWork);

  if (startDatabaseWorkWorker()) {
    logger.info('Database work worker started');
  }
};
