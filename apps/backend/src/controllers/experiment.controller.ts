import {
  sendDictionaryUpdate,
  sendFlagUpdate,
} from '@controllers/eventListener.controller';
import type {
  ExperimentPromotionIssue,
  ExperimentRoutes,
} from '@intlayer/backend-contract/experiment';
import { ExperimentModel } from '@schemas/experiment.schema';
import { deleteExperimentResults as deleteResults } from '@services/analyticsDeletion.service';
import { saveDeletedItem } from '@services/deletedItem.service';
import { readStoredDocuments } from '@services/deletedItemRestore.service';
import * as experimentService from '@services/experiment/experiment.service';
import {
  createLaunchGuard,
  type ExperimentPreflightData,
  preflightExperiment as runPreflight,
} from '@services/experiment/experimentPreflight.service';
import { promoteExperiment as runPromotion } from '@services/experiment/experimentPromotion.service';
import {
  type ExperimentResultsData,
  getExperimentResults as computeExperimentResults,
} from '@services/experiment/experimentResults.service';
import { getFlagByKey } from '@services/flag.service';
import type { ContractRequest } from '@utils/contract/registerContractRoutes';
import {
  getDatabaseRequestContext,
  handleDatabaseRequest,
} from '@utils/database/databaseRequest';
import { mapDictionaryToAPI } from '@utils/mapper/dictionary';
import {
  mapExperimentsToAPI,
  mapExperimentToAPI,
} from '@utils/mapper/experiment';
import { mapFlagToAPI } from '@utils/mapper/flag';
import { formatResponse } from '@utils/responseData';
import type { FastifyReply } from 'fastify';
import { t } from 'fastify-intlayer';
import type {
  ExperimentAPI,
  ExperimentHistoryEntryData,
} from '@/types/experiment.types';
import type { FlagDocument } from '@/types/flag.types';

/**
 * Pushes a flag whose rules or value changed to `intlayer live`.
 *
 * @param flag - Flag after the change.
 */
const notifyFlagChange = (flag: FlagDocument | undefined): void => {
  if (flag) sendFlagUpdate({ flags: [mapFlagToAPI(flag)], status: 'UPDATED' });
};

/** Lists the experiments of the session environment. */
export const getExperiments = async (
  request: ContractRequest<ExperimentRoutes['getExperiments']>,
  reply: FastifyReply
): Promise<void> =>
  handleDatabaseRequest(reply, async () => {
    const context = getDatabaseRequestContext(request);

    context.assertPermission('experiment:read');

    const experiments = await experimentService.findExperiments(context.scope);

    reply.send(
      formatResponse<ExperimentAPI[]>({
        data: mapExperimentsToAPI(experiments),
      })
    );
  });

/** Reads an experiment. */
export const getExperiment = async (
  request: ContractRequest<ExperimentRoutes['getExperiment']>,
  reply: FastifyReply
): Promise<void> =>
  handleDatabaseRequest(reply, async () => {
    const context = getDatabaseRequestContext(request);

    context.assertPermission('experiment:read');

    const experiment = await experimentService.getExperimentByKey(
      context.scope,
      request.params.experimentKey
    );

    reply.send(
      formatResponse<ExperimentAPI>({ data: mapExperimentToAPI(experiment) })
    );
  });

/** Creates a draft experiment. */
export const addExperiment = async (
  request: ContractRequest<ExperimentRoutes['addExperiment']>,
  reply: FastifyReply
): Promise<void> =>
  handleDatabaseRequest(reply, async () => {
    const context = getDatabaseRequestContext(request);

    context.assertPermission('experiment:write');

    const experiment = await experimentService.createExperiment(
      context.scope,
      request.body as experimentService.ExperimentInput,
      context.session.user.id
    );

    reply.send(
      formatResponse<ExperimentAPI>({ data: mapExperimentToAPI(experiment) })
    );
  });

/** Updates an experiment. */
export const updateExperiment = async (
  request: ContractRequest<ExperimentRoutes['updateExperiment']>,
  reply: FastifyReply
): Promise<void> =>
  handleDatabaseRequest(reply, async () => {
    const context = getDatabaseRequestContext(request);

    context.assertPermission('experiment:write');

    const { experiment, changedFlag } =
      await experimentService.updateExperiment(
        context.scope,
        request.params.experimentKey,
        request.body as Partial<experimentService.ExperimentInput>,
        context.session.user.id
      );

    notifyFlagChange(changedFlag);

    reply.send(
      formatResponse<ExperimentAPI>({ data: mapExperimentToAPI(experiment) })
    );
  });

/** Deletes a draft or archived experiment. */
export const deleteExperiment = async (
  request: ContractRequest<ExperimentRoutes['deleteExperiment']>,
  reply: FastifyReply
): Promise<void> =>
  handleDatabaseRequest(reply, async () => {
    const context = getDatabaseRequestContext(request);

    context.assertPermission('experiment:admin');

    const { experimentKey } = request.params;
    const experimentToDelete = await experimentService.getExperimentByKey(
      context.scope,
      experimentKey
    );
    const undo = await saveDeletedItem(request.session, 'experiment', () =>
      readStoredDocuments(ExperimentModel, [experimentToDelete.id])
    );
    const experiment = await experimentService.deleteExperiment(
      context.scope,
      experimentKey
    );

    reply.send(
      formatResponse<ExperimentAPI>({
        message: t({
          en: 'Experiment deleted',
          'en-GB': 'Experiment deleted',
          fr: 'Expérience supprimée',
          es: 'Experimento eliminado',
          ru: 'Эксперимент удалён',
          ja: '実験を削除しました',
          ko: '실험이 삭제되었습니다',
          zh: '实验已删除',
          de: 'Experiment gelöscht',
          ar: 'تم حذف التجربة',
          it: 'Esperimento eliminato',
          pt: 'Experimento excluído',
          hi: 'प्रयोग हटाया गया',
          tr: 'Deney silindi',
          pl: 'Usunięto eksperyment',
          id: 'Eksperimen dihapus',
          vi: 'Đã xóa thử nghiệm',
          uk: 'Експеримент видалено',
          'he-IL': 'הניסוי נמחק',
        }),
        data: mapExperimentToAPI(experiment),
        undo,
      })
    );
  });

/** Starts, pauses, resumes, completes or archives an experiment. */
export const transitionExperiment = async (
  request: ContractRequest<ExperimentRoutes['transitionExperiment']>,
  reply: FastifyReply
): Promise<void> =>
  handleDatabaseRequest(reply, async () => {
    const context = getDatabaseRequestContext(request);

    context.assertPermission('experiment:write');
    await experimentService.assertExperimentAllowance(
      context.session.organization,
      request.params.transition
    );

    const { experiment, changedFlag } =
      await experimentService.transitionExperiment(
        context.scope,
        request.params.experimentKey,
        request.params.transition,
        context.session.user.id,
        createLaunchGuard(context.scope)
      );

    notifyFlagChange(changedFlag);

    reply.send(
      formatResponse<ExperimentAPI>({ data: mapExperimentToAPI(experiment) })
    );
  });

/** Duplicates an experiment as a draft. */
export const duplicateExperiment = async (
  request: ContractRequest<ExperimentRoutes['duplicateExperiment']>,
  reply: FastifyReply
): Promise<void> =>
  handleDatabaseRequest(reply, async () => {
    const context = getDatabaseRequestContext(request);

    context.assertPermission('experiment:write');

    const experiment = await experimentService.duplicateExperiment(
      context.scope,
      request.params.experimentKey,
      context.session.user.id
    );

    reply.send(
      formatResponse<ExperimentAPI>({ data: mapExperimentToAPI(experiment) })
    );
  });

/** Computes the results of an experiment from the analytics counters. */
export const getExperimentResults = async (
  request: ContractRequest<ExperimentRoutes['getExperimentResults']>,
  reply: FastifyReply
): Promise<void> =>
  handleDatabaseRequest(reply, async () => {
    const context = getDatabaseRequestContext(request);

    context.assertPermission('experiment:read');

    const experiment = await experimentService.getExperimentByKey(
      context.scope,
      request.params.experimentKey
    );
    const flag = await getFlagByKey(context.scope, experiment.flagKey).catch(
      () => undefined
    );
    const currentRevisions = flag
      ? await experimentService.getContentRevisions(context.scope, flag)
      : {};
    const results = await computeExperimentResults(
      context.scope,
      experiment,
      currentRevisions
    );

    reply.send(formatResponse<ExperimentResultsData>({ data: results }));
  });

/** Deletes the results of an experiment, which is kept. */
export const deleteExperimentResults = async (
  request: ContractRequest<ExperimentRoutes['deleteExperimentResults']>,
  reply: FastifyReply
): Promise<void> =>
  handleDatabaseRequest(reply, async () => {
    const context = getDatabaseRequestContext(request);

    context.assertPermission('experiment:admin');

    const experiment = await experimentService.getExperimentByKey(
      context.scope,
      request.params.experimentKey
    );

    await deleteResults(context.scope.projectId, experiment.key);

    reply.send(
      formatResponse<ExperimentAPI>({
        message: t({
          en: 'Experiment results deleted',
          'en-GB': 'Experiment results deleted',
          fr: 'Résultats de l’expérience supprimés',
          es: 'Resultados del experimento eliminados',
          ru: 'Результаты эксперимента удалены',
          ja: '実験の結果を削除しました',
          ko: '실험 결과가 삭제되었습니다',
          zh: '实验结果已删除',
          de: 'Ergebnisse des Experiments gelöscht',
          ar: 'تم حذف نتائج التجربة',
          it: 'Risultati dell’esperimento eliminati',
          pt: 'Resultados do experimento excluídos',
          hi: 'प्रयोग के परिणाम हटाए गए',
          tr: 'Deney sonuçları silindi',
          pl: 'Usunięto wyniki eksperymentu',
          id: 'Hasil eksperimen dihapus',
          vi: 'Đã xóa kết quả thử nghiệm',
          uk: 'Результати експерименту видалено',
          'he-IL': 'תוצאות הניסוי נמחקו',
        }),
        data: mapExperimentToAPI(experiment),
      })
    );
  });

/** History of an experiment, most recent first. */
export const getExperimentHistory = async (
  request: ContractRequest<ExperimentRoutes['getExperimentHistory']>,
  reply: FastifyReply
): Promise<void> =>
  handleDatabaseRequest(reply, async () => {
    const context = getDatabaseRequestContext(request);

    context.assertPermission('experiment:read');

    const experiment = await experimentService.getExperimentByKey(
      context.scope,
      request.params.experimentKey
    );

    reply.send(
      formatResponse<ExperimentHistoryEntryData[]>({
        data: [...(experiment.history ?? [])].reverse(),
      })
    );
  });

/** Checks an experiment before its launch. */
export const preflightExperiment = async (
  request: ContractRequest<ExperimentRoutes['preflightExperiment']>,
  reply: FastifyReply
): Promise<void> =>
  handleDatabaseRequest(reply, async () => {
    const context = getDatabaseRequestContext(request);

    context.assertPermission('experiment:read');

    const preflight = await runPreflight(
      context.scope,
      request.body as experimentService.ExperimentInput
    );

    reply.send(formatResponse<ExperimentPreflightData>({ data: preflight }));
  });

/**
 * Promotes the winner of an experiment: `live` sets the flag value,
 * `content` rewrites the linked dictionaries and tables.
 */
export const promoteExperiment = async (
  request: ContractRequest<ExperimentRoutes['promoteExperiment']>,
  reply: FastifyReply
): Promise<void> =>
  handleDatabaseRequest(reply, async () => {
    const context = getDatabaseRequestContext(request);

    context.assertPermission('experiment:admin');

    if (request.body.step === 'content') {
      // Rewriting the content needs the right to write it
      context.assertPermission('dictionary:write');
    }

    const result = await runPromotion(
      context.scope,
      request.params.experimentKey,
      request.body,
      context.session.user.id,
      context.createOperationContext
    );

    notifyFlagChange(result.updatedFlag);

    if (result.deletedFlag) {
      sendFlagUpdate({
        flags: [mapFlagToAPI(result.deletedFlag)],
        status: 'DELETED',
      });
    }

    const dictionaryChanges = [
      ...result.updatedDictionaries.map((dictionary) => ({
        dictionary: mapDictionaryToAPI(dictionary),
        status: 'UPDATED' as const,
      })),
      ...result.deletedDictionaries.map((dictionary) => ({
        dictionary: mapDictionaryToAPI(dictionary),
        status: 'DELETED' as const,
      })),
    ];

    if (dictionaryChanges.length > 0) sendDictionaryUpdate(dictionaryChanges);

    reply.send(
      formatResponse<
        ExperimentAPI & { promotionIssues: ExperimentPromotionIssue[] }
      >({
        data: {
          ...mapExperimentToAPI(result.experiment),
          promotionIssues: result.issues,
        },
      })
    );
  });
