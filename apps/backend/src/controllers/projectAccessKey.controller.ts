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
        en: 'Access key created successfully',
        es: 'Clave de acceso creada con éxito',
        fr: "Clé d'accès créée avec succès",
        ru: 'Ключ доступа успешно создан',
        ja: 'アクセスキーが正常に作成されました',
        ko: '액세스 키가 성공적으로 생성되었습니다',
        zh: '访问密钥创建成功',
        de: 'Zugriffsschlüssel erfolgreich erstellt',
        ar: 'تم إنشاء مفتاح الوصول بنجاح',
        it: 'Chiave di accesso creata con successo',
        'en-GB': 'Access key created successfully',
        pt: 'Chave de acesso criada com sucesso',
        hi: 'एक्सेस कुंजी सफलतापूर्वक बनाई गई',
        tr: 'Erişim anahtarı başarıyla oluşturuldu',
        pl: 'Klucz dostępu został pomyślnie utworzony',
        id: 'Kunci akses berhasil dibuat',
        vi: 'Khóa truy cập đã được tạo thành công',
        uk: 'Ключ доступу успішно створено',
        'he-IL': 'מפתח הגישה נוצר בהצלחה',
      }),
      description: t({
        en: 'The access key has been created successfully',
        es: 'La clave de acceso ha sido creada con éxito',
        fr: "La clé d'accès a été créée avec succès",
        ru: 'Ключ доступа был успешно создан',
        ja: 'アクセスキーが正常に作成されました',
        ko: '액세스 키가 성공적으로 생성되었습니다',
        zh: '访问密钥已成功创建',
        de: 'Der Zugriffsschlüssel wurde erfolgreich erstellt',
        ar: 'تم إنشاء مفتاح الوصول بنجاح',
        it: 'La chiave di accesso è stata creata con successo',
        'en-GB': 'The access key has been created successfully',
        pt: 'A chave de acesso foi criada com sucesso',
        hi: 'एक्सेस कुंजी सफलतापूर्वक बना दी गई है',
        tr: 'Erişim anahtarı başarıyla oluşturuldu',
        pl: 'Klucz dostępu został pomyślnie utworzony',
        id: 'Kunci akses telah berhasil dibuat',
        vi: 'Khóa truy cập đã được tạo thành công',
        uk: 'Ключ доступу було успішно створено',
        'he-IL': 'מפתח הגישה נוצר בהצלחה',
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
        en: 'Access key deleted successfully',
        es: 'Clave de acceso eliminada con éxito',
        fr: "Clé d'accès supprimée avec succès",
        ru: 'Ключ доступа успешно удален',
        ja: 'アクセスキーが正常に削除されました',
        ko: '액세스 키가 성공적으로 삭제되었습니다',
        zh: '访问密钥删除成功',
        de: 'Zugriffsschlüssel erfolgreich gelöscht',
        ar: 'تم حذف مفتاح الوصول بنجاح',
        it: 'Chiave di accesso eliminata con successo',
        'en-GB': 'Access key deleted successfully',
        pt: 'Chave de acesso eliminada com sucesso',
        hi: 'एक्सेस कुंजी सफलतापूर्वक हटा दी गई',
        tr: 'Erişim anahtarı başarıyla silindi',
        pl: 'Klucz dostępu został pomyślnie usunięty',
        id: 'Kunci akses berhasil dihapus',
        vi: 'Khóa truy cập đã được xóa thành công',
        uk: 'Ключ доступу успішно видалено',
        'he-IL': 'מפתח הגישה נמחק בהצלחה',
      }),
      description: t({
        en: 'The access key has been deleted successfully',
        es: 'La clave de acceso ha sido eliminada con éxito',
        fr: "La clé d'accès a été supprimée avec succès",
        ru: 'Ключ доступа был успешно удален',
        ja: 'アクセスキーが正常に削除されました',
        ko: '액세스 키가 성공적으로 삭제되었습니다',
        zh: '访问密钥已成功删除',
        de: 'Der Zugriffsschlüssel wurde erfolgreich gelöscht',
        ar: 'تم حذف مفتاح الوصول بنجاح',
        it: 'La chiave di accesso è stata eliminata con successo',
        'en-GB': 'The access key has been deleted successfully',
        pt: 'A chave de acesso foi eliminada com sucesso',
        hi: 'एक्सेस कुंजी सफलतापूर्वक हटा दी गई है',
        tr: 'Erişim anahtarı başarıyla silindi',
        pl: 'Klucz dostępu został pomyślnie usunięty',
        id: 'Kunci akses telah berhasil dihapus',
        vi: 'Khóa truy cập đã được xóa thành công',
        uk: 'Ключ доступу було успішно видалено',
        'he-IL': 'מפתח הגישה נמחק בהצלחה',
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
        en: 'Access key refreshed successfully',
        es: 'Clave de acceso actualizada con éxito',
        fr: "Clé d'accès actualisée avec succès",
        ru: 'Ключ доступа успешно обновлен',
        ja: 'アクセスキーが正常に更新されました',
        ko: '액세스 키가 성공적으로 새로 고쳐졌습니다',
        zh: '访问密钥刷新成功',
        de: 'Zugriffsschlüssel erfolgreich aktualisiert',
        ar: 'تم تحديث مفتاح الوصول بنجاح',
        it: 'Chiave di accesso aggiornata con successo',
        'en-GB': 'Access key refreshed successfully',
        pt: 'Chave de acesso atualizada com sucesso',
        hi: 'एक्सेस कुंजी सफलतापूर्वक रिफ्रेश कर दी गई',
        tr: 'Erişim anahtarı başarıyla yenilendi',
        pl: 'Klucz dostępu został pomyślnie odświeżony',
        id: 'Kunci akses berhasil diperbarui',
        vi: 'Khóa truy cập đã được làm mới thành công',
        uk: 'Ключ доступу успішно оновлено',
        'he-IL': 'מפתח הגישה רוענן בהצלחה',
      }),
      description: t({
        en: 'The access key has been refreshed successfully',
        es: 'La clave de acceso ha sido actualizada con éxito',
        fr: "La clé d'accès a été actualisée avec succès",
        ru: 'Ключ доступа был успешно обновлен',
        ja: 'アクセスキーが正常に更新されました',
        ko: '액세스 키가 성공적으로 새로 고쳐졌습니다',
        zh: '访问密钥已成功刷新',
        de: 'Der Zugriffsschlüssel wurde erfolgreich aktualisiert',
        ar: 'تم تحديث مفتاح الوصول بنجاح',
        it: 'La chiave di accesso è stata aggiornata con successo',
        'en-GB': 'The access key has been refreshed successfully',
        pt: 'A chave de acesso foi atualizada com sucesso',
        hi: 'एक्सेस कुंजी सफलतापूर्वक रिफ्रेश कर दी गई है',
        tr: 'Erişim anahtarı başarıyla yenilendi',
        pl: 'Klucz dostępu został pomyślnie odświeżony',
        id: 'Kunci akses telah berhasil diperbarui',
        vi: 'Khóa truy cập đã được làm mới thành công',
        uk: 'Ключ доступу було успішно оновлено',
        'he-IL': 'מפתח הגישה רוענן בהצלחה',
      }),
      data: newAccessKey,
    });

    return reply.send(responseData);
  } catch (error) {
    return ErrorHandler.handleAppErrorResponse(reply, error as AppError);
  }
};
