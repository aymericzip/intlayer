import type { ListedTagAPI } from '@intlayer/backend-contract/tag';
import { logger } from '@logger';
import { TagModel } from '@schemas/tag.schema';
import { saveDeletedItem } from '@services/deletedItem.service';
import { readStoredDocuments } from '@services/deletedItemRestore.service';
import * as tagService from '@services/tag.service';
import { getDictionaryEnvironmentFilter } from '@utils/environmentAccess';
import { type AppError, ErrorHandler } from '@utils/errors';
import type { FiltersAndPagination } from '@utils/filtersAndPagination/getFiltersAndPaginationFromBody';
import {
  getTagFiltersAndPagination,
  type TagFiltersParams,
} from '@utils/filtersAndPagination/getTagFiltersAndPagination';
import { mapTagsToAPI, mapTagToAPI } from '@utils/mapper/tag';
import {
  formatPaginatedResponse,
  formatResponse,
  type PaginatedResponse,
  type ResponseData,
} from '@utils/responseData';
import { assertPermission, requireSession } from '@utils/sessionGuards';
import type { FastifyReply, FastifyRequest } from 'fastify';
import { t } from 'fastify-intlayer';
import type {
  Tag,
  TagAPI,
  TagCreationData,
  TagData,
  TagSchema,
} from '@/types/tag.types';

export type GetTagsParams = FiltersAndPagination<TagFiltersParams>;
export type GetTagsResult = PaginatedResponse<ListedTagAPI>;

/**
 * Retrieves a list of tags based on filters and pagination.
 */
export const getTags = async (
  request: FastifyRequest<{ Querystring: GetTagsParams }>,
  reply: FastifyReply
): Promise<void> => {
  const {
    filters,
    dictionaryTagFilters,
    sortOptions,
    pageSize,
    skip,
    page,
    getNumberOfPages,
  } = getTagFiltersAndPagination(request);

  try {
    const { organization } = requireSession(request, 'user', 'organization');
    const project = request.session?.project;

    const tags = await tagService.findTags(
      filters,
      skip,
      pageSize,
      sortOptions
    );

    assertPermission(request.session, 'tag:read', { targetTags: tags });

    const createdTagCount = await tagService.countTags(filters);
    const environmentFilter = getDictionaryEnvironmentFilter(request.session);

    const dictionaryTagKeys =
      dictionaryTagFilters && project && environmentFilter
        ? await tagService.findDictionaryTagKeys(
            {
              organizationId: organization.id,
              projectId: project.id,
              environmentFilter,
            },
            dictionaryTagFilters
          )
        : [];

    // They follow the created tags, over the pages
    const dictionaryTags = dictionaryTagKeys
      .slice(
        Math.max(0, skip - createdTagCount),
        Math.max(0, skip + pageSize - createdTagCount)
      )
      .map((key): ListedTagAPI => ({
        key,
        projectId: String(project?.id),
        organizationId: String(organization.id),
      }));
    const totalItems = createdTagCount + dictionaryTagKeys.length;

    const responseData = formatPaginatedResponse<ListedTagAPI>({
      data: [
        ...(mapTagsToAPI(tags) as unknown as ListedTagAPI[]),
        ...dictionaryTags,
      ],
      page,
      pageSize,
      totalPages: getNumberOfPages(totalItems),
      totalItems,
    });

    return reply.send(responseData);
  } catch (error) {
    return ErrorHandler.handleAppErrorResponse(reply, error as AppError);
  }
};

export type AddTagBody = TagCreationData;
export type AddTagResult = ResponseData<TagAPI>;

/**
 * Adds a new tag to the database.
 */
export const addTag = async (
  request: FastifyRequest<{ Body: AddTagBody }>,
  reply: FastifyReply
): Promise<void> => {
  const tagData = request.body;

  try {
    const { user, organization, project } = requireSession(
      request,
      'user',
      'organization',
      'project'
    );

    if (!tagData) {
      return ErrorHandler.handleGenericErrorResponse(
        reply,
        'PROJECT_DATA_NOT_FOUND'
      );
    }

    const tag: TagData = {
      creatorId: user.id,
      organizationId: organization.id,
      projectId: project.id,
      ...tagData,
    };

    assertPermission(request.session, 'tag:write', {
      targetTags: [tag as Tag],
    });

    const newTag = await tagService.createTag(tag);

    const formattedTag = mapTagToAPI(newTag);

    const responseData = formatResponse<TagAPI>({
      message: t({
        en: 'Tag created',
        'en-GB': 'Tag created',
        fr: 'Tag créé',
        es: 'Tag creado',
        ru: 'Тег создан',
        ja: 'タグが作成されました',
        ko: '태그가 생성되었습니다',
        zh: '标签已创建',
        de: 'Tag erstellt',
        ar: 'تم إنشاء العلامة',
        it: 'Tag creato',
        pt: 'Tag criada',
        hi: 'टैग बनाया गया',
        tr: 'Etiket oluşturuldu',
        pl: 'Tag został utworzony',
        id: 'Tag dibuat',
        vi: 'Thẻ đã được tạo',
        uk: 'Тег створено',
        'he-IL': 'התגית נוצרה',
      }),
      data: formattedTag,
    });

    return reply.send(responseData);
  } catch (error) {
    return ErrorHandler.handleAppErrorResponse(reply, error as AppError);
  }
};

export type UpdateTagParams = { tagId: string | Tag['id'] };
export type UpdateTagBody = Partial<TagData>;
export type UpdateTagResult = ResponseData<TagAPI>;

/**
 * Updates an existing tag in the database.
 */
export const updateTag = async (
  request: FastifyRequest<{ Params: UpdateTagParams; Body: UpdateTagBody }>,
  reply: FastifyReply
): Promise<void> => {
  const { tagId } = request.params;

  try {
    const { organization } = requireSession(request, 'user', 'organization');

    const tag = {
      _id: tagId,
      name: request.body.name,
      key: request.body.key,
      description: request.body.description,
      instructions: request.body.instructions,
    } as Partial<TagSchema> & { _id: Tag['id'] };

    const tagToDelete = await tagService.getTagById(tagId);

    assertPermission(request.session, 'tag:write', {
      targetTags: [tagToDelete],
    });

    if (String(tagToDelete.organizationId) !== String(organization.id)) {
      return ErrorHandler.handleGenericErrorResponse(
        reply,
        'TAG_NOT_IN_ORGANIZATION'
      );
    }

    const updatedTag = await tagService.updateTagById(tag._id, tag);

    const formattedTag = mapTagToAPI(updatedTag);

    const responseData = formatResponse<TagAPI>({
      message: t({
        en: 'Tag updated',
        'en-GB': 'Tag updated',
        fr: 'Tag mis à jour',
        es: 'Tag actualizado',
        ru: 'Тег обновлен',
        ja: 'タグが更新されました',
        ko: '태그가 업데이트되었습니다',
        zh: '标签已更新',
        de: 'Tag aktualisiert',
        ar: 'تم تحديث العلامة',
        it: 'Tag aggiornato',
        pt: 'Tag atualizada',
        hi: 'टैग अपडेट किया गया',
        tr: 'Etiket güncellendi',
        pl: 'Tag został zaktualizowany',
        id: 'Tag diperbarui',
        vi: 'Thẻ đã được cập nhật',
        uk: 'Тег оновлено',
        'he-IL': 'התגית עודכנה',
      }),
      data: formattedTag,
    });

    return reply.send(responseData);
  } catch (error) {
    return ErrorHandler.handleAppErrorResponse(reply, error as AppError);
  }
};

export type DeleteTagParams = { tagId: string | Tag['id'] };
export type DeleteTagResult = ResponseData<TagAPI>;

/**
 * Deletes a tag from the database by its ID.
 */
export const deleteTag = async (
  request: FastifyRequest<{ Params: DeleteTagParams }>,
  reply: FastifyReply
): Promise<void> => {
  const { tagId } = request.params;

  try {
    const { organization } = requireSession(request, 'user', 'organization');

    if (!tagId) {
      return ErrorHandler.handleGenericErrorResponse(reply, 'TAG_ID_NOT_FOUND');
    }

    const tagToDelete = await tagService.getTagById(tagId);

    assertPermission(request.session, 'tag:admin', {
      targetTags: [tagToDelete],
    });

    if (String(tagToDelete.organizationId) !== String(organization.id)) {
      return ErrorHandler.handleGenericErrorResponse(
        reply,
        'TAG_NOT_IN_ORGANIZATION'
      );
    }

    const undo = await saveDeletedItem(request.session, 'tag', () =>
      readStoredDocuments(TagModel, [tagToDelete.id])
    );
    const deletedTag = await tagService.deleteTagById(tagId);

    if (!deletedTag) {
      return ErrorHandler.handleGenericErrorResponse(reply, 'TAG_NOT_FOUND', {
        tagId,
      });
    }

    logger.info(`Tag deleted: ${String(deletedTag.id)}`);

    const formattedTag = mapTagToAPI(deletedTag);

    const responseData = formatResponse<TagAPI>({
      message: t({
        en: 'Tag deleted',
        'en-GB': 'Tag deleted',
        fr: 'Tag supprimé',
        es: 'Tag eliminado',
        ru: 'Тег удален',
        ja: 'タグが削除されました',
        ko: '태그가 삭제되었습니다',
        zh: '标签已删除',
        de: 'Tag gelöscht',
        ar: 'تم حذف العلامة',
        it: 'Tag eliminato',
        pt: 'Tag excluída',
        hi: 'टैग हटा दिया गया',
        tr: 'Etiket silindi',
        pl: 'Tag został usunięty',
        id: 'Tag dihapus',
        vi: 'Thẻ đã được xóa',
        uk: 'Тег видалено',
        'he-IL': 'התגית נמחקה',
      }),
      data: formattedTag,
      undo,
    });

    return reply.send(responseData);
  } catch (error) {
    return ErrorHandler.handleAppErrorResponse(reply, error as AppError);
  }
};
