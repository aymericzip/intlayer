import { sendFlagUpdate } from '@controllers/eventListener.controller';
import type { FlagRoutes } from '@intlayer/backend-contract/flag';
import type { FlagsConfig } from '@intlayer/types/flag';
import { FlagModel } from '@schemas/flag.schema';
import { saveDeletedItem } from '@services/deletedItem.service';
import { readStoredDocuments } from '@services/deletedItemRestore.service';
import * as flagService from '@services/flag.service';
import type { ContractRequest } from '@utils/contract/registerContractRoutes';
import {
  getDatabaseRequestContext,
  handleDatabaseRequest,
} from '@utils/database/databaseRequest';
import { mapFlagsToAPI, mapFlagToAPI } from '@utils/mapper/flag';
import { formatResponse } from '@utils/responseData';
import type { FastifyReply } from 'fastify';
import { t } from 'fastify-intlayer';
import type { FlagAPI } from '@/types/flag.types';

/**
 * Lists the flags of the session environment.
 */
export const getFlags = async (
  request: ContractRequest<FlagRoutes['getFlags']>,
  reply: FastifyReply
): Promise<void> =>
  handleDatabaseRequest(reply, async () => {
    const context = getDatabaseRequestContext(request);

    context.assertPermission('flag:read');

    const flags = await flagService.findFlags(context.scope);

    reply.send(formatResponse<FlagAPI[]>({ data: mapFlagsToAPI(flags) }));
  });

/**
 * Synchronizes the flags of the session environment with the `flags` of the
 * pushed configuration, and notifies the listeners of the values that changed.
 */
export const pushFlagDeclarations = async (
  request: ContractRequest<FlagRoutes['pushFlagDeclarations']>,
  reply: FastifyReply
): Promise<void> =>
  handleDatabaseRequest(reply, async () => {
    const context = getDatabaseRequestContext(request);

    context.assertPermission('flag:write');

    const { flags, changedFlags } = await flagService.syncFlagDeclarations(
      context.scope,
      request.body.flags as FlagsConfig,
      context.session.user.id,
      request.body.content
    );

    if (changedFlags.length > 0) {
      sendFlagUpdate({ flags: mapFlagsToAPI(changedFlags), status: 'UPDATED' });
    }

    reply.send(
      formatResponse<FlagAPI[]>({
        data: mapFlagsToAPI(flags),
      })
    );
  });

/**
 * Changes the value of a flag and pushes it to `intlayer live`.
 */
export const updateFlagValue = async (
  request: ContractRequest<FlagRoutes['updateFlagValue']>,
  reply: FastifyReply
): Promise<void> =>
  handleDatabaseRequest(reply, async () => {
    const context = getDatabaseRequestContext(request);

    context.assertPermission('flag:write');

    const flag = mapFlagToAPI(
      await flagService.updateFlagValue(
        context.scope,
        request.params.flagKey,
        request.body.value,
        context.session.user.id
      )
    );

    sendFlagUpdate({ flags: [flag], status: 'UPDATED' });

    reply.send(formatResponse<FlagAPI>({ data: flag }));
  });

/**
 * Deletes a flag and notifies `intlayer live`.
 */
export const deleteFlag = async (
  request: ContractRequest<FlagRoutes['deleteFlag']>,
  reply: FastifyReply
): Promise<void> =>
  handleDatabaseRequest(reply, async () => {
    const context = getDatabaseRequestContext(request);

    context.assertPermission('flag:admin');

    const { flagKey } = request.params;
    const flagToDelete = await flagService.getDeletableFlag(
      context.scope,
      flagKey
    );
    const undo = await saveDeletedItem(request.session, 'flag', () =>
      readStoredDocuments(FlagModel, [flagToDelete.id])
    );
    const flag = mapFlagToAPI(
      await flagService.deleteFlag(context.scope, flagKey)
    );

    sendFlagUpdate({ flags: [flag], status: 'DELETED' });

    reply.send(
      formatResponse<FlagAPI>({
        message: t({
          en: 'Flag deleted',
          'en-GB': 'Flag deleted',
          fr: 'Flag supprimé',
          es: 'Flag eliminado',
          ru: 'Флаг удалён',
          ja: 'フラグを削除しました',
          ko: '플래그가 삭제되었습니다',
          zh: '标志已删除',
          de: 'Flag gelöscht',
          ar: 'تم حذف العلم',
          it: 'Flag eliminato',
          pt: 'Flag excluída',
          hi: 'फ़्लैग हटाया गया',
          tr: 'Flag silindi',
          pl: 'Usunięto flagę',
          id: 'Flag dihapus',
          vi: 'Đã xóa cờ',
          uk: 'Прапорець видалено',
          'he-IL': 'הדגל נמחק',
        }),
        data: flag,
        undo,
      })
    );
  });

/**
 * Replaces the target and rollout rules of a flag and pushes it to
 * `intlayer live`. The rules of running experiments stay.
 */
export const updateFlagRules = async (
  request: ContractRequest<FlagRoutes['updateFlagRules']>,
  reply: FastifyReply
): Promise<void> =>
  handleDatabaseRequest(reply, async () => {
    const context = getDatabaseRequestContext(request);

    context.assertPermission('flag:write');

    const flag = mapFlagToAPI(
      await flagService.updateFlagRules(
        context.scope,
        request.params.flagKey,
        request.body.rules as flagService.FlagRuleInput[],
        context.session.user.id
      )
    );

    sendFlagUpdate({ flags: [flag], status: 'UPDATED' });

    reply.send(formatResponse<FlagAPI>({ data: flag }));
  });

/**
 * Creates the implicit flag driving the variants of a dictionary or a table.
 */
export const createContentFlag = async (
  request: ContractRequest<FlagRoutes['createContentFlag']>,
  reply: FastifyReply
): Promise<void> =>
  handleDatabaseRequest(reply, async () => {
    const context = getDatabaseRequestContext(request);

    context.assertPermission('flag:write');

    const flag = mapFlagToAPI(
      await flagService.createContentFlag(
        context.scope,
        request.body.target,
        context.session.user.id
      )
    );

    sendFlagUpdate({ flags: [flag], status: 'UPDATED' });

    reply.send(formatResponse<FlagAPI>({ data: flag }));
  });
