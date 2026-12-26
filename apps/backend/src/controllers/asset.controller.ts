import type { AssetRoutes } from '@intlayer/backend-contract/asset';
import type { Locale } from '@intlayer/types/allLocales';
import { logger } from '@logger';
import * as assetService from '@services/asset.service';
import {
  deleteAssetFromS3,
  uploadAsset as uploadAssetToS3,
  validateAssetUpload,
} from '@services/blog/assetUpload.service';
import {
  assertStorageAvailable,
  getStorageLimitBytes,
  setAssetsBytes,
} from '@services/database/databaseStorage.service';
import { getAssetS3Keys } from '@utils/asset/assetFiles';
import type { ContractRequest } from '@utils/contract/registerContractRoutes';
import { type AppError, ErrorHandler, GenericError } from '@utils/errors';
import { hasPermission } from '@utils/permissions';
import {
  formatPaginatedResponse,
  formatResponse,
  type PaginatedResponse,
  type ResponseData,
} from '@utils/responseData';
import { assertPermission, requireSession } from '@utils/sessionGuards';
import type {
  FastifyReply,
  FastifyRequest,
  RouteGenericInterface,
} from 'fastify';
import { t } from 'fastify-intlayer';
import { Types } from 'mongoose';
import type { AssetAPI } from '@/types/asset.types';
import type { Session } from '@/types/session.types';

export type GetAssetsResult = PaginatedResponse<AssetAPI>;
export type GetAssetByIdResult = ResponseData<AssetAPI>;
export type UploadAssetResult = ResponseData<AssetAPI>;
export type UpdateAssetResult = ResponseData<AssetAPI>;
export type DeleteAssetResult = ResponseData<null>;

/**
 * Lists all assets for the session's current project, paginated.
 */
/** Recomputes the bytes of the assets counted in the storage limit. */
const refreshAssetsBytes = async (
  organizationId: Types.ObjectId
): Promise<void> => {
  try {
    await setAssetsBytes(
      organizationId,
      await assetService.getOrganizationAssetsBytes(organizationId)
    );
  } catch (error) {
    logger.warn('Asset storage counter not refreshed', { error });
  }
};

export const getAssets = async (
  request: FastifyRequest<{
    Querystring: { page?: string; pageSize?: string; search?: string };
  }>,
  reply: FastifyReply
): Promise<void> => {
  try {
    const { project } = requireSession(request, 'project');
    assertPermission(request.session, 'project:read', {
      targetProjects: [project],
    });

    const { page, pageSize, search } = request.query;

    const result = await assetService.findAssets({
      projectId: project.id.toString(),
      search,
      page: page ? Number(page) : 1,
      pageSize: pageSize ? Number(pageSize) : 20,
    });

    const responseData = formatPaginatedResponse<AssetAPI>({
      data: result.data.map(
        (asset) =>
          (asset as unknown as { toJSON(): AssetAPI }).toJSON?.() ??
          (asset as unknown as AssetAPI)
      ),
      page: page ? Number(page) : 1,
      pageSize: pageSize ? Number(pageSize) : 20,
      totalPages: result.totalPages,
      totalItems: result.totalItems,
    });

    return reply.send(responseData);
  } catch (error) {
    return ErrorHandler.handleAppErrorResponse(reply, error as AppError);
  }
};

/**
 * Retrieves a single asset by ID, scoped to the session project.
 */
export const getAssetById = async (
  request: FastifyRequest<{ Params: { assetId: string } }>,
  reply: FastifyReply
): Promise<void> => {
  try {
    const { project } = requireSession(request, 'project');
    assertPermission(request.session, 'project:read', {
      targetProjects: [project],
    });

    const { assetId } = request.params;

    const asset = await assetService.getAssetById(
      assetId,
      project.id.toString()
    );

    const responseData = formatResponse<AssetAPI>({
      data:
        (asset as unknown as { toJSON(): AssetAPI }).toJSON?.() ??
        (asset as unknown as AssetAPI),
    });

    return reply.send(responseData);
  } catch (error) {
    return ErrorHandler.handleAppErrorResponse(reply, error as AppError);
  }
};

type ImageUpload = {
  buffer: Buffer;
  contentType: string;
  originalName: string;
};

/** Decodes the `X-File-Name` header, sent raw by older clients. */
const decodeFileName = (fileName: string): string => {
  try {
    return decodeURIComponent(fileName);
  } catch {
    return fileName;
  }
};

/**
 * Reads the image of an upload request, once its type, its size and the
 * storage left on the plan are checked.
 *
 * @throws GenericError when the image is refused.
 */
const readImageUpload = async (
  request: FastifyRequest<RouteGenericInterface>,
  organizationId: Types.ObjectId
): Promise<ImageUpload> => {
  const contentType = (request.headers['content-type'] ?? '').split(';')[0]!;
  const contentLength = Number(request.headers['content-length'] ?? 0);
  const validationError = validateAssetUpload(contentType, contentLength);

  if (validationError === 'UNSUPPORTED_TYPE') {
    throw new GenericError('BLOG_ASSET_UNSUPPORTED_TYPE');
  }

  if (validationError === 'TOO_LARGE') {
    throw new GenericError('BLOG_ASSET_TOO_LARGE');
  }

  // Assets and database records share the storage limit of the plan
  await assertStorageAvailable(
    organizationId,
    contentLength,
    getStorageLimitBytes(
      request.session?.organization as Parameters<
        typeof getStorageLimitBytes
      >[0]
    )
  );

  return {
    buffer: request.body as Buffer,
    contentType,
    originalName: decodeFileName(
      (request.headers['x-file-name'] as string | undefined) ?? 'upload'
    ),
  };
};

/**
 * Uploads a new asset image for the session's current project.
 *
 * Expects a raw image buffer body with the appropriate Content-Type header.
 * Optional metadata via request headers:
 *   - X-File-Name   original filename, URI-encoded (default: "upload")
 *   - X-Alt-Text    accessibility alt text
 *   - X-Caption     optional image caption
 */
export const uploadAsset = async (
  request: FastifyRequest,
  reply: FastifyReply
): Promise<void> => {
  const { project, user, roles } = request.session || {};

  if (!project) {
    return ErrorHandler.handleGenericErrorResponse(
      reply,
      'PROJECT_NOT_DEFINED'
    );
  }

  if (!user) {
    return ErrorHandler.handleGenericErrorResponse(reply, 'USER_NOT_DEFINED');
  }

  if (!hasPermission(roles || [], 'dictionary:write')(request.session as any)) {
    return ErrorHandler.handleGenericErrorResponse(reply, 'PERMISSION_DENIED');
  }

  const organizationId = new Types.ObjectId(String(project.organizationId));
  const alt = request.headers['x-alt-text'] as string | undefined;
  const caption = request.headers['x-caption'] as string | undefined;
  const projectId = project.id.toString();

  try {
    const { buffer, contentType, originalName } = await readImageUpload(
      request,
      organizationId
    );

    const { s3Key, publicUrl, size } = await uploadAssetToS3(
      buffer,
      projectId,
      originalName,
      contentType
    );

    const asset = await assetService.createAsset({
      projectId: project.id,
      originalName,
      mimeType: contentType,
      size,
      s3Key,
      publicUrl,
      uploadedBy: user.id,
      ...(alt && { alt }),
      ...(caption && { caption }),
    });

    await refreshAssetsBytes(organizationId);

    const assetJSON =
      (asset as unknown as { toJSON(): AssetAPI }).toJSON?.() ??
      (asset as unknown as AssetAPI);

    const responseData = formatResponse<AssetAPI>({
      message: t({
        en: 'Asset uploaded successfully',
        'en-GB': 'Asset uploaded successfully',
        fr: 'Ressource téléchargée avec succès',
        es: 'Recurso subido correctamente',
        ru: 'Ресурс успешно загружен',
        ja: 'アセットが正常にアップロードされました',
        ko: '자산이 성공적으로 업로드되었습니다',
        zh: '资源上传成功',
        de: 'Asset erfolgreich hochgeladen',
        ar: 'تم رفع المورد بنجاح',
        it: 'Risorsa caricata con successo',
        pt: 'Recurso enviado com sucesso',
        hi: 'एसेट सफलतापूर्वक अपलोड किया गया',
        tr: 'Varlık başarıyla yüklendi',
        pl: 'Zasób przesłany pomyślnie',
        id: 'Aset berhasil diunggah',
        vi: 'Tải lên tài sản thành công',
        uk: 'Ресурс успішно завантажено',
        'he-IL': 'הקובץ הועלה בהצלחה',
      }),
      data: assetJSON,
    });

    return reply.status(201).send(responseData);
  } catch (error) {
    return ErrorHandler.handleAppErrorResponse(reply, error as AppError);
  }
};

/**
 * Updates mutable metadata (name, alt text, caption) of an asset.
 */
export const updateAsset = async (
  request: FastifyRequest<{
    Params: { assetId: string };
    Body: { originalName?: string; alt?: string; caption?: string };
  }>,
  reply: FastifyReply
): Promise<void> => {
  const { project, roles } = request.session || {};

  if (!project) {
    return ErrorHandler.handleGenericErrorResponse(
      reply,
      'PROJECT_NOT_DEFINED'
    );
  }

  if (!hasPermission(roles || [], 'dictionary:write')(request.session as any)) {
    return ErrorHandler.handleGenericErrorResponse(reply, 'PERMISSION_DENIED');
  }

  const { assetId } = request.params;
  const { originalName, alt, caption } = request.body;

  try {
    const asset = await assetService.updateAsset(
      assetId,
      project.id.toString(),
      { originalName, alt, caption }
    );

    const assetJSON =
      (asset as unknown as { toJSON(): AssetAPI }).toJSON?.() ??
      (asset as unknown as AssetAPI);

    return reply.send(formatResponse<AssetAPI>({ data: assetJSON }));
  } catch (error) {
    return ErrorHandler.handleAppErrorResponse(reply, error as AppError);
  }
};

/**
 * Removes every file of an asset from S3 (localized ones included), then its
 * record from the database.
 */
export const deleteAsset = async (
  request: FastifyRequest<{ Params: { assetId: string } }>,
  reply: FastifyReply
): Promise<void> => {
  try {
    const { project } = requireSession(request, 'project');
    assertPermission(request.session, 'dictionary:write');

    const { assetId } = request.params;

    const projectId = project.id.toString();

    const asset = await assetService.getAssetById(assetId, projectId);

    // Files first: if the storage fails, the asset stays and can be retried
    await Promise.all(getAssetS3Keys(asset).map(deleteAssetFromS3));
    await assetService.deleteAsset(assetId, projectId);
    await refreshAssetsBytes(
      new Types.ObjectId(String(request.session?.project?.organizationId))
    );

    const responseData = formatResponse<null>({
      message: t({
        en: 'Asset deleted',
        'en-GB': 'Asset deleted',
        fr: 'Ressource supprimée',
        es: 'Recurso eliminado',
        ru: 'Ресурс удалён',
        ja: 'アセットが削除されました',
        ko: '자산이 삭제되었습니다',
        zh: '资源已删除',
        de: 'Asset gelöscht',
        ar: 'تم حذف المورد',
        it: 'Risorsa eliminata',
        pt: 'Recurso excluído',
        hi: 'एसेट हटाया गया',
        tr: 'Varlık silindi',
        pl: 'Zasób usunięty',
        id: 'Aset dihapus',
        vi: 'Tài sản đã bị xóa',
        uk: 'Ресурс видалено',
        'he-IL': 'הקובץ נמחק',
      }),
      data: null,
    });

    return reply.send(responseData);
  } catch (error) {
    return ErrorHandler.handleAppErrorResponse(reply, error as AppError);
  }
};

/**
 * Refuses a locale outside of the ones the member may write.
 *
 * @throws GenericError `LOCALE_NOT_ALLOWED`.
 */
const assertLocaleAllowed = (session: Session, locale: Locale): void => {
  const { allowedLocales } = session;

  if (allowedLocales && !allowedLocales.includes(locale)) {
    throw new GenericError('LOCALE_NOT_ALLOWED', { locale });
  }
};

/** Removes a file no asset uses anymore; a failure only leaves an orphan. */
const removeUnusedFile = async (s3Key: string | undefined): Promise<void> => {
  if (!s3Key) return;

  await deleteAssetFromS3(s3Key).catch((error) =>
    logger.warn('Unused asset file not removed', { s3Key, error })
  );
};

/**
 * Sets the image an asset serves in a locale, from the same URL as the
 * default one. Expects a raw image body, like `uploadAsset`.
 */
export const uploadAssetLocalizedFile = async (
  request: ContractRequest<AssetRoutes['uploadAssetLocalizedFile']>,
  reply: FastifyReply
): Promise<void> => {
  try {
    const session = requireSession(request, 'project', 'user');
    const { project, user } = session;
    const { assetId, locale } = request.params;
    assertLocaleAllowed(session, locale);
    assertPermission(session, 'dictionary:write', {
      translatedLocales: [locale],
    });

    const projectId = project.id.toString();
    const organizationId = new Types.ObjectId(String(project.organizationId));

    // Nothing is uploaded for an unknown asset
    await assetService.getAssetById(assetId, projectId);

    const { buffer, contentType, originalName } = await readImageUpload(
      request,
      organizationId
    );
    const uploadedFile = await uploadAssetToS3(
      buffer,
      projectId,
      originalName,
      contentType
    );

    const { asset, replacedS3Key } = await assetService
      .setAssetLocalizedFile(assetId, projectId, {
        ...uploadedFile,
        locale,
        originalName,
        mimeType: contentType,
        uploadedBy: new Types.ObjectId(String(user.id)),
        uploadedAt: new Date(),
      })
      .catch(async (error) => {
        await removeUnusedFile(uploadedFile.s3Key);
        throw error;
      });

    await removeUnusedFile(replacedS3Key);
    await refreshAssetsBytes(organizationId);

    return reply.send(
      formatResponse<AssetAPI>({
        message: t({
          en: 'Localized image saved',
          'en-GB': 'Localised image saved',
          fr: 'Image localisée enregistrée',
          es: 'Imagen localizada guardada',
          ru: 'Локализованное изображение сохранено',
          ja: 'ローカライズ画像を保存しました',
          ko: '현지화된 이미지가 저장되었습니다',
          zh: '本地化图片已保存',
          de: 'Lokalisiertes Bild gespeichert',
          ar: 'تم حفظ الصورة المترجمة',
          it: 'Immagine localizzata salvata',
          pt: 'Imagem localizada salva',
          hi: 'स्थानीयकृत छवि सहेजी गई',
          tr: 'Yerelleştirilmiş görsel kaydedildi',
          pl: 'Zlokalizowany obraz zapisany',
          id: 'Gambar terlokalisasi disimpan',
          vi: 'Đã lưu ảnh bản địa hóa',
          uk: 'Локалізоване зображення збережено',
          'he-IL': 'התמונה המותאמת לשפה נשמרה',
        }),
        data: asset.toJSON() as unknown as AssetAPI,
      })
    );
  } catch (error) {
    return ErrorHandler.handleAppErrorResponse(reply, error as AppError);
  }
};

/**
 * Removes the image an asset serves in a locale: the default one is served
 * again.
 */
export const deleteAssetLocalizedFile = async (
  request: ContractRequest<AssetRoutes['deleteAssetLocalizedFile']>,
  reply: FastifyReply
): Promise<void> => {
  try {
    const session = requireSession(request, 'project');
    const { project } = session;
    const { assetId, locale } = request.params;
    assertLocaleAllowed(session, locale);
    assertPermission(session, 'dictionary:write', {
      translatedLocales: [locale],
    });

    const { asset, removedS3Key } = await assetService.removeAssetLocalizedFile(
      assetId,
      project.id.toString(),
      locale
    );

    await removeUnusedFile(removedS3Key);
    await refreshAssetsBytes(
      new Types.ObjectId(String(project.organizationId))
    );

    return reply.send(
      formatResponse<AssetAPI>({
        message: t({
          en: 'Localized image removed',
          'en-GB': 'Localised image removed',
          fr: 'Image localisée supprimée',
          es: 'Imagen localizada eliminada',
          ru: 'Локализованное изображение удалено',
          ja: 'ローカライズ画像を削除しました',
          ko: '현지화된 이미지가 삭제되었습니다',
          zh: '本地化图片已删除',
          de: 'Lokalisiertes Bild entfernt',
          ar: 'تمت إزالة الصورة المترجمة',
          it: 'Immagine localizzata rimossa',
          pt: 'Imagem localizada removida',
          hi: 'स्थानीयकृत छवि हटाई गई',
          tr: 'Yerelleştirilmiş görsel kaldırıldı',
          pl: 'Zlokalizowany obraz usunięty',
          id: 'Gambar terlokalisasi dihapus',
          vi: 'Đã xóa ảnh bản địa hóa',
          uk: 'Локалізоване зображення видалено',
          'he-IL': 'התמונה המותאמת לשפה הוסרה',
        }),
        data: asset.toJSON() as unknown as AssetAPI,
      })
    );
  } catch (error) {
    return ErrorHandler.handleAppErrorResponse(reply, error as AppError);
  }
};
