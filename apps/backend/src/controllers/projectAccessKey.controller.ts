import type { RouteBody } from '@intlayer/backend-contract/defineRoute';
import type { ProjectRoutes } from '@intlayer/backend-contract/project';
import { logger } from '@logger';
import { sendAccessKeyNotification } from '@services/accessKeyNotification.service';
import { saveDeletedItem } from '@services/deletedItem.service';
import { readProjectEntry } from '@services/deletedItemRestore.service';
import { sendEmail } from '@services/email.service';
import * as projectAccessKeyService from '@services/projectAccessKey.service';
import { type AppError, ErrorHandler, GenericError } from '@utils/errors';
import {
  hasPermission,
  intersectPermissions,
  type Permission,
  restrictAccessKeyPermissions,
} from '@utils/permissions';
import { formatResponse, type ResponseData } from '@utils/responseData';
import { assertPermission, requireSession } from '@utils/sessionGuards';
import type { FastifyReply, FastifyRequest } from 'fastify';
import { t } from 'fastify-intlayer';
import type { AccessKeyData, OAuth2Access } from '@/types/project.types';

/**
 * Limits of a key created by a session. An access key creates keys at most as
 * wide as itself: no requested limit means its own ones.
 *
 * @param requestedLimits - Limits of the request, `null` for none.
 * @param sessionLimits - Limits of the access key of the session, if any.
 * @throws GenericError `PERMISSION_DENIED` beyond the limits of the session.
 */
const getNewKeyLimits = <Limit>(
  requestedLimits: Limit[] | null | undefined,
  sessionLimits: Limit[] | null | undefined
): Limit[] | null => {
  if (!sessionLimits) return requestedLimits ?? null;
  if (!requestedLimits) return sessionLimits;

  if (!requestedLimits.every((limit) => sessionLimits.includes(limit))) {
    throw new GenericError('PERMISSION_DENIED');
  }

  return requestedLimits;
};

export type AddNewAccessKeyBody = AccessKeyData;
export type AddNewAccessKeyResponse = ResponseData<OAuth2Access>;

/**
 * Adds a new access key to a project.
 */
export const addNewAccessKey = async (
  request: FastifyRequest<{ Body: AddNewAccessKeyBody }>,
  reply: FastifyReply
): Promise<void> => {
  const {
    user,
    project,
    organization,
    roles,
    permissions,
    accessKeyId,
    allowedEnvironmentIds: sessionEnvironmentIds,
    allowedLocales: sessionLocales,
  } = request.session || {};
  const {
    grants,
    name,
    expiresAt,
    allowedEnvironmentIds,
    allowedLocales,
    allowedIpAddresses,
  } = request.body;

  if (!project) {
    return ErrorHandler.handleGenericErrorResponse(
      reply,
      'PROJECT_NOT_DEFINED'
    );
  }

  if (!user) {
    return ErrorHandler.handleGenericErrorResponse(reply, 'USER_NOT_DEFINED');
  }

  if (
    !hasPermission(
      roles || [],
      'project:write'
    )({
      ...request.session,
      targetProjectIds: [project.id],
    })
  ) {
    return ErrorHandler.handleGenericErrorResponse(reply, 'PERMISSION_DENIED');
  }

  const filteredPermisions = intersectPermissions(
    permissions || [],
    (grants as Permission[]) || []
  );

  try {
    const newKeyLocales = getNewKeyLimits(
      allowedLocales,
      accessKeyId ? sessionLocales : null
    );
    const sessionAccessKey = accessKeyId
      ? project.oAuth2Access?.find(({ clientId }) => clientId === accessKeyId)
      : undefined;
    const newAccessKey = await projectAccessKeyService.addNewAccessKey(
      {
        name,
        expiresAt,
        grants: restrictAccessKeyPermissions(filteredPermisions, newKeyLocales),
        allowedEnvironmentIds: getNewKeyLimits(
          allowedEnvironmentIds,
          accessKeyId ? sessionEnvironmentIds : null
        ),
        allowedLocales: newKeyLocales,
        allowedIpAddresses: getNewKeyLimits(
          allowedIpAddresses,
          sessionAccessKey?.allowedIpAddresses
        ),
      },
      project.id,
      user
    );

    const responseData = formatResponse<OAuth2Access>({
      message: t({
        en: 'Access key created',
        es: 'Clave de acceso creada',
        fr: "Clé d'accès créée",
        ru: 'Ключ доступа создан',
        ja: 'アクセスキーが作成されました',
        ko: '액세스 키가 생성되었습니다',
        zh: '访问密钥已创建',
        de: 'Zugriffsschlüssel erstellt',
        ar: 'تم إنشاء مفتاح الوصول',
        it: 'Chiave di accesso creata',
        'en-GB': 'Access key created',
        pt: 'Chave de acesso criada',
        hi: 'एक्सेस कुंजी बनाई गई',
        tr: 'Erişim anahtarı oluşturuldu',
        pl: 'Klucz dostępu został utworzony',
        id: 'Kunci akses dibuat',
        vi: 'Khóa truy cập đã được tạo',
        uk: 'Ключ доступу створено',
        'he-IL': 'מפתח הגישה נוצר',
      }),
      data: newAccessKey,
    });

    sendEmail({
      type: 'oAuthTokenCreated',
      to: user.email,
      organizationId: organization?.id,
      username: user.name,
      applicationName: newAccessKey.name ?? newAccessKey.clientId,
      scopes: newAccessKey.grants,
      tokenDetailsUrl: `${process.env.STUDIO_URL}/oauth2/token`,
      securityLogUrl: `${process.env.STUDIO_URL}/security-log`,
      supportUrl: `${process.env.STUDIO_URL}/support`,
    });

    return reply.send(responseData);
  } catch (error) {
    return ErrorHandler.handleAppErrorResponse(reply, error as AppError);
  }
};

export type DeleteAccessKeyBody = RouteBody<ProjectRoutes['deleteAccessKey']>;
export type DeleteAccessKeyResponse = ResponseData<null>;

/**
 * Deletes an access key from a project.
 */
export const deleteAccessKey = async (
  request: FastifyRequest<{ Body: DeleteAccessKeyBody }>,
  reply: FastifyReply
): Promise<void> => {
  const { clientId } = request.body;

  try {
    const { user, project } = requireSession(request, 'project', 'user');

    if (!clientId) {
      return ErrorHandler.handleGenericErrorResponse(
        reply,
        'CLIENT_ID_NOT_FOUND'
      );
    }

    assertPermission(request.session, 'project:write', {
      targetProjectIds: [project.id],
    });

    const undo = await saveDeletedItem(request.session, 'accessKey', () => {
      const accessKey = project.oAuth2Access.find(
        (candidate) =>
          candidate.clientId === clientId &&
          String(candidate.userId) === String(user.id)
      );

      return accessKey
        ? readProjectEntry(project.id, 'oAuth2Access', accessKey.id)
        : [];
    });

    const deletedAccessKey = await projectAccessKeyService.deleteAccessKey(
      clientId,
      project,
      user.id
    );

    if (!deletedAccessKey) {
      return ErrorHandler.handleGenericErrorResponse(
        reply,
        'ACCESS_KEY_NOT_FOUND',
        {
          clientId,
        }
      );
    }

    const responseData = formatResponse<null>({
      message: t({
        en: 'Access key deleted',
        es: 'Clave de acceso eliminada',
        fr: "Clé d'accès supprimée",
        ru: 'Ключ доступа удален',
        ja: 'アクセスキーが削除されました',
        ko: '액세스 키가 삭제되었습니다',
        zh: '访问密钥已删除',
        de: 'Zugriffsschlüssel gelöscht',
        ar: 'تم حذف مفتاح الوصول',
        it: 'Chiave di accesso eliminata',
        'en-GB': 'Access key deleted',
        pt: 'Chave de acesso eliminada',
        hi: 'एक्सेस कुंजी हटा दी गई',
        tr: 'Erişim anahtarı silindi',
        pl: 'Klucz dostępu został usunięty',
        id: 'Kunci akses dihapus',
        vi: 'Khóa truy cập đã được xóa',
        uk: 'Ключ доступу видалено',
        'he-IL': 'מפתח הגישה נמחק',
      }),
      data: null,
      undo,
    });

    sendAccessKeyNotification({
      kind: 'deleted',
      accessKey: deletedAccessKey,
      project,
      eventDate: new Date(),
    }).catch((error) =>
      logger.error(`Failed to send access key deletion email: ${error}`)
    );

    return reply.send(responseData);
  } catch (error) {
    return ErrorHandler.handleAppErrorResponse(reply, error as AppError);
  }
};

export type RefreshAccessKeyBody = RouteBody<ProjectRoutes['refreshAccessKey']>;
export type RefreshAccessKeyResponse = ResponseData<OAuth2Access>;

/**
 * Refreshes an access key from a project.
 */
export const refreshAccessKey = async (
  request: FastifyRequest<{ Body: RefreshAccessKeyBody }>,
  reply: FastifyReply
): Promise<void> => {
  const { clientId } = request.body;

  try {
    const { user, project } = requireSession(request, 'project', 'user');

    if (!clientId) {
      return ErrorHandler.handleGenericErrorResponse(
        reply,
        'CLIENT_ID_NOT_FOUND'
      );
    }

    assertPermission(request.session, 'project:write', {
      targetProjectIds: [project?.id],
    });

    // The response holds the new secret: an access key would get the rights
    // of the wider keys of its creator
    const { accessKeyId } = request.session ?? {};

    if (accessKeyId && accessKeyId !== clientId) {
      throw new GenericError('PERMISSION_DENIED');
    }

    const newAccessKey = await projectAccessKeyService.refreshAccessKey(
      clientId,
      project?.id,
      user?.id
    );

    const responseData = formatResponse<OAuth2Access>({
      message: t({
        en: 'Access key refreshed',
        es: 'Clave de acceso actualizada',
        fr: "Clé d'accès actualisée",
        ru: 'Ключ доступа обновлен',
        ja: 'アクセスキーが更新されました',
        ko: '액세스 키가 새로 고쳐졌습니다',
        zh: '访问密钥已刷新',
        de: 'Zugriffsschlüssel aktualisiert',
        ar: 'تم تحديث مفتاح الوصول',
        it: 'Chiave di accesso aggiornata',
        'en-GB': 'Access key refreshed',
        pt: 'Chave de acesso atualizada',
        hi: 'एक्सेस कुंजी रिफ्रेश कर दी गई',
        tr: 'Erişim anahtarı yenilendi',
        pl: 'Klucz dostępu został odświeżony',
        id: 'Kunci akses diperbarui',
        vi: 'Khóa truy cập đã được làm mới',
        uk: 'Ключ доступу оновлено',
        'he-IL': 'מפתח הגישה רוענן',
      }),
      data: newAccessKey,
    });

    return reply.send(responseData);
  } catch (error) {
    return ErrorHandler.handleAppErrorResponse(reply, error as AppError);
  }
};
