import {
  sendDictionaryUpdate,
  sendFlagUpdate,
} from '@controllers/eventListener.controller';
import type { DeletedItemRoutes } from '@intlayer/backend-contract/deletedItem';
import { restoreDeletedRecords } from '@services/database/databaseRecordRestore.service';
import {
  consumeDeletedItem,
  getDeletedDocuments,
  getDeletedItem,
} from '@services/deletedItem.service';
import {
  restoreAccessKey,
  restoreBlogComments,
  restoreDictionaries,
  restoreEnvironment,
  restoreExperiment,
  restoreFlag,
  restoreGlossaryTerm,
  restoreTag,
} from '@services/deletedItemRestore.service';
import type { ContractRequest } from '@utils/contract/registerContractRoutes';
import {
  type DatabaseRequestContext,
  getDatabaseRequestContext,
  handleDatabaseRequest,
} from '@utils/database/databaseRequest';
import { assertEnvironmentAllowed } from '@utils/environmentAccess';
import { GenericError } from '@utils/errors';
import { mapDictionaryToAPI } from '@utils/mapper/dictionary';
import { mapFlagToAPI } from '@utils/mapper/flag';
import type { Permission } from '@utils/permissions';
import { formatResponse } from '@utils/responseData';
import {
  assertAdmin,
  assertPermission,
  requireSession,
} from '@utils/sessionGuards';
import type { FastifyReply, FastifyRequest } from 'fastify';
import { t } from 'fastify-intlayer';
import type { Types } from 'mongoose';
import type {
  DeletedItem,
  DeletedItemDocuments,
  DeletedItemKind,
} from '@/types/deletedItem.types';
import type { Tag } from '@/types/tag.types';

type RestorationInput<Kind extends DeletedItemKind> = {
  request: Pick<FastifyRequest, 'session'>;
  deletedItem: DeletedItem;
  documents: DeletedItemDocuments[Kind][];
};

/**
 * Checks the permission the deletion asked for, which the user may have lost
 * since, then returns the work to run.
 */
type Restorer<Kind extends DeletedItemKind> = (
  input: RestorationInput<Kind>
) => () => Promise<void>;

/** Refuses to undo, from a project, a deletion made in another one. */
const throwOutOfScope = (): never => {
  throw new GenericError('DELETED_ITEM_NOT_FOUND');
};

/** Project of the session, which must be the one of the deletion. */
const requireDeletionProject = (
  {
    request,
    deletedItem,
  }: Omit<RestorationInput<DeletedItemKind>, 'documents'>,
  permission: 'project:write' | 'project:admin' | 'dictionary:admin'
): Types.ObjectId => {
  const { project } = requireSession(request, 'project');

  if (
    !deletedItem.projectId ||
    String(project.id) !== String(deletedItem.projectId)
  ) {
    return throwOutOfScope();
  }

  if (permission === 'dictionary:admin') {
    assertPermission(request.session, permission);
  } else {
    assertPermission(request.session, permission, {
      targetProjectIds: [String(project.id)],
    });
  }

  return deletedItem.projectId;
};

/** Context of the environment of the session, which must hold the element. */
const requireDeletionScope = (
  request: Pick<FastifyRequest, 'session'>,
  target: { projectId: Types.ObjectId; environmentId: Types.ObjectId | null },
  permission: Permission,
  permissionTarget?: { table: string; recordId?: string }
): DatabaseRequestContext => {
  const context = getDatabaseRequestContext(request);

  if (
    String(context.scope.projectId) !== String(target.projectId) ||
    String(context.scope.environmentId) !== String(target.environmentId ?? null)
  ) {
    return throwOutOfScope();
  }

  context.assertPermission(permission, permissionTarget);

  return context;
};

/** First document of a deletion, which always holds one. */
const getFirstDocument = <Document>(documents: Document[]): Document => {
  const [document] = documents;

  return document ?? throwOutOfScope();
};

const restorers: { [Kind in DeletedItemKind]: Restorer<Kind> } = {
  accessKey: ({ documents, ...input }) => {
    const projectId = requireDeletionProject(input, 'project:write');
    const accessKey = getFirstDocument(documents);

    return () => restoreAccessKey(projectId, accessKey);
  },

  environment: ({ documents, ...input }) => {
    const projectId = requireDeletionProject(input, 'project:admin');
    const environment = getFirstDocument(documents);

    return () => restoreEnvironment(projectId, environment);
  },

  dictionary: ({ documents, ...input }) => {
    requireDeletionProject(input, 'dictionary:admin');

    const session = requireSession(input.request, 'project');

    for (const { environmentId } of documents) {
      assertEnvironmentAllowed(session, environmentId);
    }

    return async () => {
      const dictionaries = await restoreDictionaries(documents);

      sendDictionaryUpdate(
        dictionaries.map((dictionary) => ({
          dictionary: mapDictionaryToAPI(dictionary),
          status: 'ADDED',
        }))
      );
    };
  },

  tag: ({ request, documents }) => {
    const { organization } = requireSession(request, 'organization');
    const tag = getFirstDocument(documents);

    if (String(organization.id) !== String(tag.organizationId)) {
      return throwOutOfScope();
    }

    assertPermission(request.session, 'tag:admin', {
      targetTags: [{ ...tag, id: tag._id } as unknown as Tag],
    });

    return () => restoreTag(tag);
  },

  glossaryTerm: ({ request, documents }) => {
    const { project } = requireSession(request, 'project');
    const glossaryTerm = getFirstDocument(documents);

    if (String(project.id) !== String(glossaryTerm.projectId)) {
      return throwOutOfScope();
    }

    assertPermission(request.session, 'glossary:admin');

    return () => restoreGlossaryTerm(glossaryTerm);
  },

  flag: ({ request, documents }) => {
    const deletedFlag = getFirstDocument(documents);

    requireDeletionScope(request, deletedFlag, 'flag:admin');

    return async () => {
      const flag = await restoreFlag(deletedFlag);

      if (flag) {
        sendFlagUpdate({ flags: [mapFlagToAPI(flag)], status: 'UPDATED' });
      }
    };
  },

  experiment: ({ request, documents }) => {
    const experiment = getFirstDocument(documents);

    requireDeletionScope(request, experiment, 'experiment:admin');

    return () => restoreExperiment(experiment);
  },

  blogComment: ({ request, documents }) => {
    assertAdmin(request.session);

    return () => restoreBlogComments(documents);
  },

  databaseRecord: ({ request, documents }) => {
    // The records asked for come first, the cascades follow
    const { record: firstRecord } = getFirstDocument(documents);
    const { table } = firstRecord;
    const recordCount = documents.filter(
      ({ type, record }) =>
        type === 'deleted' && record.table === table && !record.variantOf
    ).length;
    const context =
      recordCount > 1
        ? requireDeletionScope(request, firstRecord, 'databaseRecord:admin', {
            table,
          })
        : requireDeletionScope(request, firstRecord, 'databaseRecord:write', {
            table,
            recordId: String(firstRecord.variantOf ?? firstRecord._id),
          });

    return () =>
      restoreDeletedRecords(context.createOperationContext(), documents);
  },
};

/** Loads the copies of a deletion and prepares its restoration. */
const prepareRestoration = async <Kind extends DeletedItemKind>(
  request: Pick<FastifyRequest, 'session'>,
  deletedItemId: string,
  deletedItem: DeletedItem,
  kind: Kind
): Promise<() => Promise<void>> => {
  const restorer: Restorer<Kind> = restorers[kind];

  return restorer({
    request,
    deletedItem,
    documents: await getDeletedDocuments(deletedItemId, kind),
  });
};

/** Undoes a recent deletion of the user, once. */
export const restoreDeletedItem = async (
  request: ContractRequest<DeletedItemRoutes['restoreDeletedItem']>,
  reply: FastifyReply
): Promise<void> =>
  handleDatabaseRequest(reply, async () => {
    const { user } = requireSession(request, 'user');
    const { deletedItemId } = request.params;
    const deletedItem = await getDeletedItem(deletedItemId, user.id);
    const restore = await prepareRestoration(
      request,
      deletedItemId,
      deletedItem,
      deletedItem.kind
    );

    await consumeDeletedItem(deletedItemId, user.id, restore);

    reply.send(
      formatResponse<null>({
        message: t({
          en: 'Deletion undone',
          'en-GB': 'Deletion undone',
          fr: 'Suppression annulée',
          es: 'Eliminación deshecha',
          ru: 'Удаление отменено',
          ja: '削除を取り消しました',
          ko: '삭제가 취소되었습니다',
          zh: '已撤销删除',
          de: 'Löschung rückgängig gemacht',
          ar: 'تم التراجع عن الحذف',
          it: 'Eliminazione annullata',
          pt: 'Exclusão desfeita',
          hi: 'हटाना पूर्ववत किया गया',
          tr: 'Silme geri alındı',
          pl: 'Cofnięto usunięcie',
          id: 'Penghapusan diurungkan',
          vi: 'Đã hoàn tác thao tác xóa',
          uk: 'Видалення скасовано',
          'he-IL': 'המחיקה בוטלה',
        }),
        data: null,
      })
    );
  });
