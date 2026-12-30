import type { GlossaryRoutes } from '@intlayer/backend-contract/glossary';
import { GlossaryTermModel } from '@schemas/glossaryTerm.schema';
import { saveDeletedItem } from '@services/deletedItem.service';
import { readStoredDocuments } from '@services/deletedItemRestore.service';
import * as glossaryService from '@services/glossary.service';
import type { ContractRequest } from '@utils/contract/registerContractRoutes';
import { type AppError, ErrorHandler } from '@utils/errors';
import {
  mapConfigurationTermToAPI,
  mapGlossaryTermToAPI,
} from '@utils/mapper/glossary';
import { formatResponse } from '@utils/responseData';
import { assertPermission, requireSession } from '@utils/sessionGuards';
import type { FastifyReply } from 'fastify';
import { t } from 'fastify-intlayer';
import type { GlossaryTermAPI } from '@/types/glossary.types';

/**
 * Lists the glossary of the project: the terms of the pushed configuration,
 * read only, then those added in Studio.
 */
export const getGlossary = async (
  request: ContractRequest<GlossaryRoutes['getGlossary']>,
  reply: FastifyReply
): Promise<void> => {
  try {
    const { project } = requireSession(request, 'user', 'project');

    assertPermission(request.session, 'glossary:read');

    const terms = await glossaryService.findGlossaryTerms(project.id);

    return reply.send(
      formatResponse<GlossaryTermAPI[]>({
        data: [
          ...(project.configuration?.ai?.glossary ?? []).map(
            mapConfigurationTermToAPI
          ),
          ...terms.map(mapGlossaryTermToAPI),
        ],
      })
    );
  } catch (error) {
    return ErrorHandler.handleAppErrorResponse(reply, error as AppError);
  }
};

/** Adds a term to the glossary. */
export const addGlossaryTerm = async (
  request: ContractRequest<GlossaryRoutes['addGlossaryTerm']>,
  reply: FastifyReply
): Promise<void> => {
  try {
    const { user, organization, project } = requireSession(
      request,
      'user',
      'organization',
      'project'
    );

    assertPermission(
      request.session,
      'glossary:write',
      glossaryService.getCreationChanges(request.body)
    );

    const glossaryTerm = await glossaryService.createGlossaryTerm(
      request.body,
      {
        projectId: project.id,
        organizationId: organization.id,
        creatorId: user.id,
      }
    );

    return reply.send(
      formatResponse<GlossaryTermAPI>({
        message: t({
          en: 'Term added',
          'en-GB': 'Term added',
          fr: 'Terme ajouté',
          es: 'Término añadido',
          ru: 'Термин добавлен',
          ja: '用語を追加しました',
          ko: '용어가 추가되었습니다',
          zh: '术语已添加',
          de: 'Begriff hinzugefügt',
          ar: 'تمت إضافة المصطلح',
          it: 'Termine aggiunto',
          pt: 'Termo adicionado',
          hi: 'शब्द जोड़ा गया',
          tr: 'Terim eklendi',
          pl: 'Dodano termin',
          id: 'Istilah ditambahkan',
          vi: 'Đã thêm thuật ngữ',
          uk: 'Термін додано',
          'he-IL': 'המונח נוסף',
        }),
        data: mapGlossaryTermToAPI(glossaryTerm),
      })
    );
  } catch (error) {
    return ErrorHandler.handleAppErrorResponse(reply, error as AppError);
  }
};

/** Updates a term added in Studio. */
export const updateGlossaryTerm = async (
  request: ContractRequest<GlossaryRoutes['updateGlossaryTerm']>,
  reply: FastifyReply
): Promise<void> => {
  try {
    const { project } = requireSession(request, 'user', 'project');
    const { termId } = request.params;
    const storedTerm = await glossaryService.getGlossaryTerm(
      project.id,
      termId
    );

    assertPermission(
      request.session,
      'glossary:write',
      glossaryService.getUpdateChanges(storedTerm, request.body)
    );

    const glossaryTerm = await glossaryService.updateGlossaryTerm(
      project.id,
      termId,
      request.body
    );

    return reply.send(
      formatResponse<GlossaryTermAPI>({
        message: t({
          en: 'Term updated',
          'en-GB': 'Term updated',
          fr: 'Terme modifié',
          es: 'Término actualizado',
          ru: 'Термин обновлён',
          ja: '用語を更新しました',
          ko: '용어가 업데이트되었습니다',
          zh: '术语已更新',
          de: 'Begriff aktualisiert',
          ar: 'تم تحديث المصطلح',
          it: 'Termine aggiornato',
          pt: 'Termo atualizado',
          hi: 'शब्द अपडेट किया गया',
          tr: 'Terim güncellendi',
          pl: 'Zaktualizowano termin',
          id: 'Istilah diperbarui',
          vi: 'Đã cập nhật thuật ngữ',
          uk: 'Термін оновлено',
          'he-IL': 'המונח עודכן',
        }),
        data: mapGlossaryTermToAPI(glossaryTerm),
      })
    );
  } catch (error) {
    return ErrorHandler.handleAppErrorResponse(reply, error as AppError);
  }
};

/** Deletes a term added in Studio. */
export const deleteGlossaryTerm = async (
  request: ContractRequest<GlossaryRoutes['deleteGlossaryTerm']>,
  reply: FastifyReply
): Promise<void> => {
  try {
    const { project } = requireSession(request, 'user', 'project');

    assertPermission(request.session, 'glossary:admin');

    const storedTerm = await glossaryService.getGlossaryTerm(
      project.id,
      request.params.termId
    );
    const undo = await saveDeletedItem(request.session, 'glossaryTerm', () =>
      readStoredDocuments(GlossaryTermModel, [storedTerm.id])
    );
    const glossaryTerm = await glossaryService.deleteGlossaryTerm(
      project.id,
      request.params.termId
    );

    return reply.send(
      formatResponse<GlossaryTermAPI>({
        message: t({
          en: 'Term deleted',
          'en-GB': 'Term deleted',
          fr: 'Terme supprimé',
          es: 'Término eliminado',
          ru: 'Термин удалён',
          ja: '用語を削除しました',
          ko: '용어가 삭제되었습니다',
          zh: '术语已删除',
          de: 'Begriff gelöscht',
          ar: 'تم حذف المصطلح',
          it: 'Termine eliminato',
          pt: 'Termo excluído',
          hi: 'शब्द हटाया गया',
          tr: 'Terim silindi',
          pl: 'Usunięto termin',
          id: 'Istilah dihapus',
          vi: 'Đã xóa thuật ngữ',
          uk: 'Термін видалено',
          'he-IL': 'המונח נמחק',
        }),
        data: mapGlossaryTermToAPI(glossaryTerm),
        undo,
      })
    );
  } catch (error) {
    return ErrorHandler.handleAppErrorResponse(reply, error as AppError);
  }
};
