import { isDeepStrictEqual } from 'node:util';
import * as eventListener from '@controllers/eventListener.controller';
import type { DictionaryRoutes } from '@intlayer/backend-contract/dictionary';
import type { UndoAPI } from '@intlayer/backend-contract/responseData';
import { getEditedContent } from '@intlayer/core/plugins';
import type { Locale } from '@intlayer/types/allLocales';
import type {
  ContentNode,
  DictionaryId,
  Dictionary as LocalDictionary,
  LocalDictionaryId,
} from '@intlayer/types/dictionary';
import { getNodeAttributeKey } from '@intlayer/types/nodeType';
import { logger } from '@logger';
import { DictionaryModel } from '@schemas/dictionary.schema';
import { saveDeletedItem } from '@services/deletedItem.service';
import { readStoredDocuments } from '@services/deletedItemRestore.service';
import * as dictionaryService from '@services/dictionary.service';
import * as projectService from '@services/project.service';
import { scheduleDictionarySourceSync } from '@services/sourceSync/sourceSyncQueue';
import { addTranslationJob } from '@services/translationQueue.service';
import * as webhooksService from '@services/webhook.service';
import type { ContractRequest } from '@utils/contract/registerContractRoutes';
import { getTranslatedLocales } from '@utils/dictionaryAccess';
import { ensureArrayQueryFilter } from '@utils/ensureArrayQueryFilter';
import { ensureMongoDocumentToObject } from '@utils/ensureMongoDocumentToObject';
import {
  assertEnvironmentAllowed,
  getEnvironmentLimitsFilter,
  getNewDictionaryEnvironmentId,
  isEnvironmentAllowed,
  requireDictionaryEnvironmentFilter,
} from '@utils/environmentAccess';
import { AppError, ErrorHandler } from '@utils/errors';
import {
  type DictionaryFiltersParams,
  getDictionaryFiltersAndPagination,
} from '@utils/filtersAndPagination/getDictionaryFiltersAndPagination';
import type { FiltersAndPagination } from '@utils/filtersAndPagination/getFiltersAndPaginationFromBody';
import { toMultilingualContent } from '@utils/localeDictionaries';
import { mapDictionaryToAPI } from '@utils/mapper/dictionary';
import { hasPermission } from '@utils/permissions';
import { isRedisReady } from '@utils/redis/connectRedis';
import {
  formatPaginatedResponse,
  formatResponse,
  type PaginatedResponse,
  type ResponseData,
} from '@utils/responseData';
import { assertPermission, requireSession } from '@utils/sessionGuards';
import type { FastifyReply, FastifyRequest } from 'fastify';
import { t } from 'fastify-intlayer';
import type { Types } from 'mongoose';
import type {
  Dictionary,
  DictionaryAPI,
  DictionaryCreationData,
  DictionaryData,
  DictionaryDocument,
  VersionedContent,
} from '@/types/dictionary.types';
import type { Session } from '@/types/session.types';

export type GetDictionariesParams =
  FiltersAndPagination<DictionaryFiltersParams>;
export type GetDictionariesResult = PaginatedResponse<DictionaryAPI>;

/** `$metadata` attribute of the markdown nodes, computed by `md()`. */
const MARKDOWN_METADATA_KEY = getNodeAttributeKey('metadata');

/**
 * Drops the `$metadata` attributes of a content: the build computes them from
 * the markdown, so they are never stored.
 */
const removeMetadata = <T extends Record<string, any>>(obj: T): T => {
  if (Array.isArray(obj)) {
    return obj.map(removeMetadata) as unknown as T;
  }

  if (obj && typeof obj === 'object') {
    const clone: T = {} as T;
    for (const key in obj) {
      if (key !== MARKDOWN_METADATA_KEY) {
        clone[key] = removeMetadata(obj[key]);
      }
    }
    return clone as T;
  }

  return obj as T;
};

/**
 * Extracts the qualifier coordinates (`variant` / `item` / `locale`) and `importMode` from
 * a pushed dictionary so sibling declarations sharing a `key` stay distinct and
 * can be re-merged into a qualified group on pull. Only defined fields are
 * returned so plain dictionaries persist nothing extra.
 */
const extractQualifiers = (
  source: Pick<LocalDictionary, 'variant' | 'item' | 'locale' | 'importMode'>
): Partial<DictionaryData> => ({
  ...(source.variant !== undefined && { variant: source.variant }),
  ...(source.item !== undefined && { item: source.item }),
  ...(source.locale !== undefined && { locale: source.locale }),
  ...(source.importMode !== undefined && { importMode: source.importMode }),
});

/**
 * Picks where the dictionary is declared in the codebase, so CMS edits can be
 * committed back to its `.content` file, and the component the compiler
 * extracted it from.
 */
const extractSource = (
  source: Pick<
    LocalDictionary,
    'location' | 'filePath' | 'messageFile' | 'componentFilePath'
  >
): Partial<DictionaryData> => ({
  ...(source.location !== undefined && { location: source.location }),
  ...(source.filePath !== undefined && { filePath: source.filePath }),
  ...(source.messageFile !== undefined && { messageFile: source.messageFile }),
  ...(source.componentFilePath !== undefined && {
    componentFilePath: source.componentFilePath,
  }),
});

/** Time left to the CLI to push the files of every locale of a dictionary. */
const LOCALE_PUSH_SETTLE_MS = 15_000;

/**
 * Fields a push updates besides the content. One the client does not send keeps
 * its stored value, so it is not a change.
 */
const PUSHED_METADATA_FIELDS = [
  'title',
  'description',
  'tags',
  'variant',
  'item',
  'locale',
  'importMode',
  'metadata',
  'location',
  'filePath',
  'messageFile',
  'componentFilePath',
] as const satisfies (keyof Dictionary & keyof LocalDictionary)[];

/**
 * Retrieves a list of dictionaries based on filters and pagination.
 */
export const getDictionaries = async (
  request: FastifyRequest<{ Querystring: GetDictionariesParams }>,
  reply: FastifyReply
): Promise<void> => {
  const { filters, sortOptions, pageSize, skip, page, getNumberOfPages } =
    getDictionaryFiltersAndPagination(request);

  try {
    const { project } = requireSession(request, 'project', 'user');

    const projectFilters = { ...filters, projectIds: project.id };
    const dictionaries = await dictionaryService.findDictionaries(
      projectFilters,
      skip,
      pageSize,
      sortOptions
    );

    assertPermission(request.session, 'dictionary:read', {
      targetDictionaries: dictionaries,
    });

    const totalItems =
      await dictionaryService.countDictionaries(projectFilters);

    const dictionariesAPI = dictionaries.map((el) => mapDictionaryToAPI(el));

    const responseData = formatPaginatedResponse<DictionaryAPI>({
      data: dictionariesAPI,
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

export type GetDictionariesKeysResult = ResponseData<string[]>;

/**
 * Retrieves a list of dictionaries keys based on filters and pagination.
 */
export const getDictionariesKeys = async (
  _request: FastifyRequest,
  reply: FastifyReply
) => {
  try {
    const { project } = requireSession(_request, 'project');

    const dictionaries = await dictionaryService.findDictionarySummaries({
      projectIds: project.id,
      ...requireDictionaryEnvironmentFilter(_request.session),
    });

    assertPermission(_request.session, 'dictionary:read', {
      targetDictionaries: dictionaries,
    });

    const dictionariesKeys = dictionaries.map((dictionary) => dictionary.key);

    const responseData = formatResponse<string[]>({
      data: dictionariesKeys,
    });

    return reply.send(responseData);
  } catch (error) {
    return ErrorHandler.handleAppErrorResponse(reply, error as AppError);
  }
};

export type GetDictionariesUpdateTimestampResult = ResponseData<
  Record<DictionaryId, { key: string; updatedAt: number }>
>;

/**
 * Retrieves a list of dictionaries keys based on filters and pagination.
 */
export const getDictionariesUpdateTimestamp = async (
  _request: FastifyRequest,
  reply: FastifyReply
) => {
  try {
    const { project } = requireSession(_request, 'project');

    const dictionaries = await dictionaryService.findDictionarySummaries({
      projectIds: project.id,
      ...requireDictionaryEnvironmentFilter(_request.session),
    });

    assertPermission(_request.session, 'dictionary:read', {
      targetDictionaries: dictionaries,
    });

    const dictionariesUpdateTimestamp: Record<
      string,
      { key: string; updatedAt: number }
    > = {};
    for (const dictionary of dictionaries) {
      dictionariesUpdateTimestamp[String(dictionary._id)] = {
        key: dictionary.key,
        updatedAt: new Date(dictionary.updatedAt).getTime(),
      };
    }

    const responseData = formatResponse<
      Record<string, { key: string; updatedAt: number }>
    >({
      data: dictionariesUpdateTimestamp,
    });

    return reply.send(responseData);
  } catch (error) {
    return ErrorHandler.handleAppErrorResponse(reply, error as AppError);
  }
};

export type GetDictionaryParams = { dictionaryKey: string };
export type GetDictionaryQuery = { version?: string };
export type GetDictionaryResult = ResponseData<DictionaryAPI>;

/**
 * Retrieves a list of dictionaries based on filters and pagination.
 */
export const getDictionaryByKey = async (
  request: FastifyRequest<{
    Params: GetDictionaryParams;
    Querystring: GetDictionaryQuery;
  }>,
  reply: FastifyReply
): Promise<void> => {
  const { dictionaryKey } = request.params;
  const version = request.query.version;

  try {
    const { project } = requireSession(request, 'project', 'user');

    const dictionary = await dictionaryService.getDictionaryByKey(
      dictionaryKey,
      project.id,
      requireDictionaryEnvironmentFilter(request.session).environmentId
    );

    if (!dictionary) {
      return ErrorHandler.handleGenericErrorResponse(
        reply,
        'DICTIONARY_NOT_FOUND'
      );
    }

    assertPermission(request.session, 'dictionary:read', {
      targetDictionaries: [dictionary],
    });

    if (!dictionary.projectIds.map(String).includes(String(project.id))) {
      return ErrorHandler.handleGenericErrorResponse(
        reply,
        'DICTIONARY_PROJECT_MISMATCH'
      );
    }

    const apiResult = mapDictionaryToAPI(dictionary, version);

    const responseData = formatResponse<DictionaryAPI>({
      data: apiResult,
    });

    return reply.send(responseData);
  } catch (error) {
    return ErrorHandler.handleAppErrorResponse(reply, error as AppError);
  }
};

export type GetDictionariesByKeysQuery = {
  /**
   * Dictionary keys to retrieve, either as a comma-separated string or as a
   * repeated query parameter.
   */
  keys: string | string[];
  version?: string;
};
export type GetDictionariesByKeysResult = ResponseData<DictionaryAPI[]>;

/**
 * Maximum number of dictionary keys accepted by a single batch request. Keeps
 * the generated query string within safe URL length limits.
 */
export const MAX_DICTIONARY_KEYS_PER_REQUEST = 25;

/**
 * Retrieves several dictionaries at once from their keys.
 *
 * Batch counterpart of {@link getDictionaryByKey}, used to pull remote
 * dictionaries with far fewer round trips. Keys that resolve to no dictionary
 * of the current project are simply absent from the response, so callers can
 * reconcile the returned list against the keys they requested. A key shared by
 * several qualified dictionaries (`variant` / `item`) yields every sibling.
 */
export const getDictionariesByKeys = async (
  request: FastifyRequest<{ Querystring: GetDictionariesByKeysQuery }>,
  reply: FastifyReply
): Promise<void> => {
  const { project, user } = request.session || {};
  const { keys, version } = request.query;

  if (!project) {
    return ErrorHandler.handleGenericErrorResponse(
      reply,
      'PROJECT_NOT_DEFINED'
    );
  }
  if (!user) {
    return ErrorHandler.handleGenericErrorResponse(reply, 'USER_NOT_DEFINED');
  }

  const dictionaryKeys = [
    ...new Set(
      (ensureArrayQueryFilter(keys) ?? [])
        .map((dictionaryKey) => dictionaryKey.trim())
        .filter((dictionaryKey) => dictionaryKey.length > 0)
    ),
  ];

  if (dictionaryKeys.length === 0) {
    return ErrorHandler.handleGenericErrorResponse(
      reply,
      'NO_DICTIONARIES_PROVIDED'
    );
  }

  if (dictionaryKeys.length > MAX_DICTIONARY_KEYS_PER_REQUEST) {
    return ErrorHandler.handleGenericErrorResponse(
      reply,
      'DICTIONARY_INVALID_FIELDS'
    );
  }

  try {
    const dictionaries = await dictionaryService.getDictionariesByKeys(
      dictionaryKeys,
      project.id,
      requireDictionaryEnvironmentFilter(request.session).environmentId
    );

    assertPermission(request.session, 'dictionary:read', {
      targetDictionaries: dictionaries,
    });

    const dictionariesAPI = dictionaries.map((dictionary) =>
      mapDictionaryToAPI(dictionary, version)
    );

    const responseData = formatResponse<DictionaryAPI[]>({
      data: dictionariesAPI,
    });

    return reply.send(responseData);
  } catch (error) {
    return ErrorHandler.handleAppErrorResponse(reply, error as AppError);
  }
};

/**
 * Whether every target project belongs to the organization: dictionaries
 * must never be attached to another tenant's project.
 */
const areProjectsInOrganization = async (
  projectIds: (string | Types.ObjectId)[],
  organizationId: string
): Promise<boolean> => {
  const uniqueProjectIds = [...new Set(projectIds.map(String))];
  const projects = await projectService.findProjects(
    { _id: { $in: uniqueProjectIds } },
    0,
    uniqueProjectIds.length
  );

  return (
    projects.length === uniqueProjectIds.length &&
    projects.every(
      (targetProject) => String(targetProject.organizationId) === organizationId
    )
  );
};

export type AddDictionaryBody = { dictionary: DictionaryCreationData };
export type AddDictionaryResult = ResponseData<DictionaryAPI>;

/**
 * Adds a new dictionary to the database.
 */
export const addDictionary = async (
  request: FastifyRequest<{ Body: AddDictionaryBody }>,
  reply: FastifyReply
): Promise<void> => {
  const { project, user } = request.session || {};
  const dictionaryData = request.body.dictionary;

  if (!dictionaryData) {
    return ErrorHandler.handleGenericErrorResponse(
      reply,
      'DICTIONARY_DATA_NOT_FOUND'
    );
  }

  if (!project) {
    return ErrorHandler.handleGenericErrorResponse(
      reply,
      'PROJECT_NOT_DEFINED'
    );
  }

  if (!user) {
    return ErrorHandler.handleGenericErrorResponse(reply, 'USER_NOT_DEFINED');
  }

  if (!dictionaryData.projectIds?.includes(String(project.id))) {
    return ErrorHandler.handleGenericErrorResponse(
      reply,
      'DICTIONARY_PROJECT_MISMATCH'
    );
  }

  if (
    !(await areProjectsInOrganization(
      dictionaryData.projectIds,
      String(project.organizationId)
    ))
  ) {
    return ErrorHandler.handleGenericErrorResponse(
      reply,
      'DICTIONARY_PROJECT_MISMATCH'
    );
  }

  const dictionary: Omit<DictionaryData, 'environmentId'> = {
    key: dictionaryData.key,
    title: dictionaryData.title,
    description: dictionaryData.description,
    ...extractQualifiers(dictionaryData),
    metadata: dictionaryData.metadata,
    content: new Map([
      [
        'v1',
        {
          // Remove metadata as markdown metadata are dynamic data inserted at build time
          content: removeMetadata(dictionaryData.content ?? {}) as ContentNode,
        },
      ],
    ]),
    creatorId: user.id,
    projectIds: dictionaryData.projectIds ?? [String(project.id)],
  };

  try {
    assertPermission(request.session, 'dictionary:write');

    const newDictionary = await dictionaryService.createDictionary({
      ...dictionary,
      environmentId: getNewDictionaryEnvironmentId(request.session),
    });

    const apiResult = mapDictionaryToAPI(newDictionary);

    const responseData = formatResponse<DictionaryAPI>({
      message: t({
        en: 'Dictionary created successfully',
        'en-GB': 'Dictionary created successfully',
        fr: 'Dictionnaire créé avec succès',
        es: 'Diccionario creado con éxito',
        ru: 'Словарь успешно создан',
        ja: '辞書が正常に作成されました',
        ko: '사전이 성공적으로 생성되었습니다',
        zh: '字典已成功创建',
        de: 'Wörterbuch erfolgreich erstellt',
        ar: 'تم إنشاء القاموس بنجاح',
        it: 'Dizionario creato con successo',
        pt: 'Dicionário criado com sucesso',
        hi: 'शब्दकोश सफलतापूर्वक बनाया गया',
        tr: 'Sözlük başarıyla oluşturuldu',
        pl: 'Słownik został pomyślnie utworzony',
        id: 'Kamus berhasil dibuat',
        vi: 'Từ điển đã được tạo thành công',
        uk: 'Словник успішно створено',
        'he-IL': 'המילון נוצר בהצלחה',
      }),
      description: t({
        en: 'Your dictionary has been created successfully',
        'en-GB': 'Your dictionary has been created successfully',
        fr: 'Votre dictionnaire a été créé avec succès',
        es: 'Su diccionario ha sido creado con éxito',
        ru: 'Ваш словарь был успешно создан',
        ja: '辞書は正常に作成されました',
        ko: '사전이 성공적으로 생성되었습니다',
        zh: '您的字典已成功创建',
        de: 'Ihr Wörterbuch wurde erfolgreich erstellt',
        ar: 'لقد تم إنشاء قاموسك بنجاح',
        it: 'Il tuo dizionario è stato creato con successo',
        pt: 'Seu dicionário foi criado com sucesso',
        hi: 'आपका शब्दकोश सफलतापूर्वक बना लिया गया है',
        tr: 'Sözlüğünüz başarıyla oluşturuldu',
        pl: 'Twój słownik został pomyślnie utworzony',
        id: 'Kamus Anda telah berhasil dibuat',
        vi: 'Từ điển của bạn đã được tạo thành công',
        uk: 'Ваш словник успішно створено',
        'he-IL': 'המילון שלכם נוצר בהצלחה',
      }),
      data: apiResult,
    });

    eventListener.sendDictionaryUpdate([
      {
        dictionary: mapDictionaryToAPI(newDictionary),
        status: 'ADDED',
      },
    ]);

    // Trigger CI builds if configured
    if (project) {
      try {
        const fullProject = await projectService.getProjectById(project.id);
        await webhooksService.triggerAll(fullProject);
      } catch (error) {
        // Log error but don't fail the dictionary creation
        logger.error(
          'Failed to trigger CI builds after dictionary creation',
          error
        );
      }
    }

    return reply.send(responseData);
  } catch (error) {
    return ErrorHandler.handleAppErrorResponse(reply, error as AppError);
  }
};

export type PushDictionariesBody = {
  dictionaries: LocalDictionary[];
};
type PushDictionariesResultData = {
  newDictionaries: {
    key: string;
    localId: LocalDictionaryId;
    id: string | undefined;
  }[];
  updatedDictionaries: {
    key: string;
    localId: LocalDictionaryId;
    id: string | undefined;
  }[];
  upToDateDictionaries: {
    key: string;
    localId: LocalDictionaryId;
    id: string | undefined;
  }[];
  error: {
    id: string | undefined;
    key: string;
    localId: LocalDictionaryId | undefined;
    message: string;
  }[];
};
export type PushDictionariesResult = ResponseData<PushDictionariesResultData>;

/** Content of the last version of a stored dictionary. */
const getLastContent = (
  dictionary: DictionaryDocument
): DictionaryAPI['content'] | null => {
  const lastVersion = [...dictionary.content.keys()].at(-1);

  return lastVersion === undefined
    ? null
    : ((dictionary.content.get(lastVersion)
        ?.content as DictionaryAPI['content']) ?? null);
};

/** Plain copy of a field: Mongoose arrays never equal the ones of a request. */
const toPlainValue = (value: unknown): unknown =>
  JSON.parse(JSON.stringify(value ?? null));

/** Whether the fields a push sends besides the content are the stored ones. */
const isSamePushedMetadata = (
  remoteDictionary: DictionaryDocument,
  pushedDictionary: LocalDictionary
): boolean =>
  PUSHED_METADATA_FIELDS.every(
    (field) =>
      pushedDictionary[field] === undefined ||
      // `null` clears the field: already the case when it is not stored
      isDeepStrictEqual(
        toPlainValue(remoteDictionary[field]),
        toPlainValue(pushedDictionary[field])
      )
  );

/** Whether the session may write anything in the dictionaries of the project. */
const canWriteDictionaries = (session: Session | null | undefined): boolean =>
  Boolean(
    hasPermission(session?.roles ?? [], 'dictionary:write')(session ?? {})
  );

/**
 * Checks a push of a member who only writes translations: a reviewer, or a
 * member limited to some locales. Runs before the first write, so a refused
 * push saves nothing.
 *
 * @throws GenericError `PERMISSION_DENIED`.
 */
const assertTranslationsPush = async (
  session: Session | null | undefined,
  dictionaries: LocalDictionary[]
): Promise<void> => {
  for (const dictionary of dictionaries) {
    // A new dictionary is never a translation
    if (dictionary.id === undefined) {
      assertPermission(session, 'dictionary:write');
      continue;
    }

    const remoteDictionary = await dictionaryService
      .getDictionaryById(dictionary.id)
      .catch((error) => {
        // Reported by the push itself
        if (isDictionaryNotFoundError(error)) return null;
        throw error;
      });

    if (!remoteDictionary) continue;

    assertPermission(session, 'dictionary:write', {
      translatedLocales: isSamePushedMetadata(remoteDictionary, dictionary)
        ? getTranslatedLocales({
            previousContent: getLastContent(remoteDictionary),
            nextContent: removeMetadata(dictionary.content),
            dictionaryLocale: remoteDictionary.locale,
          })
        : undefined,
    });
  }
};

/** Whether a service failed because the dictionary does not exist. */
const isDictionaryNotFoundError = (error: unknown): error is AppError =>
  error instanceof AppError && error.errorKey === 'DICTIONARY_NOT_FOUND';

/**
 * Gives the pushed dictionaries without id the one of the dictionary already
 * pushed from the same declaration, so it is updated instead of duplicated.
 */
const resolveDeclaredIds = (
  dictionaries: LocalDictionary[],
  projectId: string | Types.ObjectId,
  environmentId: string | null
): Promise<LocalDictionary[]> =>
  Promise.all(
    dictionaries.map(async (dictionary) => {
      const { id, filePath } = dictionary;

      if (id !== undefined || !filePath) return dictionary;

      const declaredDictionary = await dictionaryService.findDeclaredDictionary(
        { ...dictionary, filePath },
        projectId,
        environmentId
      );

      return declaredDictionary
        ? { ...dictionary, id: String(declaredDictionary.id) as DictionaryId }
        : dictionary;
    })
  );

/**
 * Check each dictionaries, add the new ones and update the existing ones.
 */
export const pushDictionaries = async (
  request: FastifyRequest<{ Body: PushDictionariesBody }>,
  reply: FastifyReply
): Promise<void> => {
  // Normalize the input: handle both { dictionaries: [...] } and { dictionaries: { dictionaries: [...] } }
  // The latter can happen due to client-side double-wrapping issues
  let dictionaryData = request.body.dictionaries;
  if (
    dictionaryData &&
    !Array.isArray(dictionaryData) &&
    typeof dictionaryData === 'object' &&
    'dictionaries' in dictionaryData &&
    Array.isArray(
      (dictionaryData as unknown as PushDictionariesBody).dictionaries
    )
  ) {
    dictionaryData = (dictionaryData as unknown as PushDictionariesBody)
      .dictionaries;
  }

  if (
    typeof dictionaryData === 'object' &&
    Array.isArray(dictionaryData) &&
    dictionaryData.length === 0
  ) {
    return ErrorHandler.handleGenericErrorResponse(
      reply,
      'DICTIONARIES_NOT_PROVIDED'
    );
  } else if (!dictionaryData) {
    return ErrorHandler.handleGenericErrorResponse(
      reply,
      'DICTIONARY_DATA_NOT_FOUND'
    );
  }

  try {
    const { project, user } = requireSession(request, 'project', 'user');

    dictionaryData = await resolveDeclaredIds(
      dictionaryData,
      project.id,
      getNewDictionaryEnvironmentId(request.session)
    );

    const isTranslationsPush = !canWriteDictionaries(request.session);

    if (isTranslationsPush) {
      await assertTranslationsPush(request.session, dictionaryData);
    }

    const existingDictionaries = dictionaryData.filter(
      (dictionary) => dictionary.id !== undefined
    );
    const newDictionaries = dictionaryData.filter(
      (dictionary) => dictionary.id === undefined
    );

    const newDictionariesResult: PushDictionariesResultData['newDictionaries'] =
      [];
    const updatedDictionariesResult: PushDictionariesResultData['updatedDictionaries'] =
      [];
    const upToDateDictionariesResult: PushDictionariesResultData['upToDateDictionaries'] =
      [];
    const errorResult: PushDictionariesResultData['error'] = [];
    /** Complete dictionaries: listeners are selected by project from them. */
    const dictionaryChanges: eventListener.SendDictionaryUpdateArg[] = [];

    // Captures previous/new content per updated dictionary so auto-fill can
    // detect which source (default-locale) nodes were edited and re-translate them.
    const editedSourceById = new Map<
      string,
      { oldContent: ContentNode | null; newContent: ContentNode }
    >();

    for (const dictionaryDataEl of newDictionaries) {
      const dictionary: DictionaryData = {
        title: dictionaryDataEl.title,
        description: dictionaryDataEl.description,
        tags: dictionaryDataEl.tags ?? [],
        ...extractQualifiers(dictionaryDataEl),
        metadata: dictionaryDataEl.metadata,
        ...extractSource(dictionaryDataEl),
        projectIds: [String(project.id)],
        creatorId: user.id,
        content: new Map([
          // Remove metadata as markdown metadata are dynamic data inserted at build time

          [
            'v1',
            {
              content:
                removeMetadata(dictionaryDataEl.content) ?? ({} as ContentNode),
            },
          ],
        ]),
        key: dictionaryDataEl.key,
      };

      try {
        const newDictionary = await dictionaryService.createDictionary({
          ...dictionary,
          environmentId: getNewDictionaryEnvironmentId(request.session),
        });
        newDictionariesResult.push({
          key: newDictionary.key,
          localId: dictionaryDataEl.localId!,
          id: String(newDictionary.id),
        });
        dictionaryChanges.push({
          dictionary: mapDictionaryToAPI(newDictionary),
          status: 'ADDED',
        });
      } catch (error) {
        errorResult.push({
          id: dictionaryDataEl.id!,
          key: dictionaryDataEl.key,
          localId: dictionaryDataEl.localId!,
          message: (error as AppError).message,
        });
      }
    }

    for (const dictionaryDataEl of existingDictionaries) {
      let remoteDictionary: DictionaryDocument;

      try {
        remoteDictionary = await dictionaryService.getDictionaryById(
          dictionaryDataEl.id!
        );
      } catch (error) {
        if (!isDictionaryNotFoundError(error)) throw error;

        // Deleted since the last pull: the other dictionaries are still pushed
        errorResult.push({
          id: dictionaryDataEl.id!,
          key: dictionaryDataEl.key,
          localId: dictionaryDataEl.localId!,
          message: error.message,
        });
        continue;
      }

      // The id comes from the client: never update another project's dictionary
      if (
        !remoteDictionary.projectIds.map(String).includes(String(project.id))
      ) {
        errorResult.push({
          id: dictionaryDataEl.id!,
          key: dictionaryDataEl.key,
          localId: dictionaryDataEl.localId!,
          message: 'Dictionary does not belong to the selected project',
        });
        continue;
      }

      if (
        !isEnvironmentAllowed(request.session, remoteDictionary.environmentId)
      ) {
        errorResult.push({
          id: dictionaryDataEl.id!,
          key: dictionaryDataEl.key,
          localId: dictionaryDataEl.localId!,
          message: 'Access to the environment of the dictionary is not allowed',
        });
        continue;
      }

      // Remove metadata as markdown metadata are dynamic data inserted at build time
      const cleanedContent = removeMetadata(dictionaryDataEl.content);

      const lastContent = getLastContent(remoteDictionary);

      const isSameContent = isDeepStrictEqual(lastContent, cleanedContent);

      const isSameMetadata = isSamePushedMetadata(
        remoteDictionary,
        dictionaryDataEl
      );

      if (isSameContent && isSameMetadata) {
        upToDateDictionariesResult.push({
          key: remoteDictionary.key,
          localId: dictionaryDataEl.localId!,
          id: String(remoteDictionary.id),
        });
        continue;
      }

      // Only increment the content version when the content itself changed;
      // metadata-only updates reuse the existing versioned content map.
      const newContent: VersionedContent = new Map(remoteDictionary.content);
      if (!isSameContent) {
        const newContentVersion =
          dictionaryService.incrementVersion(remoteDictionary);
        newContent.set(newContentVersion, {
          content: cleanedContent,
        });
      }

      // The check of a translations push covers the content only
      const dictionary: Partial<DictionaryData> = isTranslationsPush
        ? { content: newContent }
        : {
            ...ensureMongoDocumentToObject(remoteDictionary),
            ...dictionaryDataEl,
            content: newContent,
            projectIds: [String(project.id)],
            environmentId: remoteDictionary.environmentId,
            creatorId: user.id,
            key: remoteDictionary.key,
          };

      try {
        // Update by id, not key: qualified siblings (collections / variants /
        // meta records) share a key, so a key lookup would target the wrong
        // document. We already resolved the exact remote doc by id above.
        const updatedDictionary = await dictionaryService.updateDictionaryById(
          remoteDictionary.id,
          dictionary
        );
        updatedDictionariesResult.push({
          key: updatedDictionary.key,
          localId: dictionaryDataEl.localId!,
          id: String(updatedDictionary.id),
        });
        dictionaryChanges.push({
          dictionary: mapDictionaryToAPI(updatedDictionary),
          status: 'UPDATED',
        });
        editedSourceById.set(String(updatedDictionary.id), {
          oldContent: lastContent,
          newContent: cleanedContent as ContentNode,
        });
      } catch (error) {
        errorResult.push({
          id: dictionaryDataEl.id!,
          key: dictionaryDataEl.key,
          localId: dictionaryDataEl.localId!,
          message: (error as AppError).message,
        });
      }
    }

    const result: PushDictionariesResultData = {
      newDictionaries: newDictionariesResult,
      updatedDictionaries: updatedDictionariesResult,
      upToDateDictionaries: upToDateDictionariesResult,
      error: errorResult,
    };

    const responseData = formatResponse<PushDictionariesResultData>({
      message: t({
        en: 'Dictionaries updated successfully',
        'en-GB': 'Dictionaries updated successfully',
        fr: 'Dictionnaires mis à jour avec succès',
        es: 'Diccionarios actualizados con éxito',
        ru: 'Словари успешно обновлены',
        ja: '辞書が正常に更新されました',
        ko: '사전이 성공적으로 업데이트되었습니다',
        zh: '字典已成功更新',
        de: 'Wörterbücher erfolgreich aktualisiert',
        ar: 'تم تحديث القواميس بنجاح',
        it: 'Dizionari aggiornati con successo',
        pt: 'Dicionários atualizados com sucesso',
        hi: 'शब्दकोश सफलतापूर्वक अपडेट किए गए',
        tr: 'Sözlükler başarıyla güncellendi',
        pl: 'Słowniki zostały pomyślnie zaktualizowane',
        id: 'Kamus berhasil diperbarui',
        vi: 'Từ điển đã được cập nhật thành công',
        uk: 'Словники успішно оновлені',
        'he-IL': 'המילונים עודכנו בהצלחה',
      }),
      description: t({
        en: 'Your dictionaries have been updated successfully',
        'en-GB': 'Your dictionaries have been updated successfully',
        fr: 'Vos dictionnaires ont été mis à jour avec succès',
        es: 'Sus diccionarios han sido actualizados con éxito',
        ru: 'Ваши словари были успешно обновлены',
        ja: '辞書は正常に更新されました',
        ko: '사전이 성공적으로 업데이트되었습니다',
        zh: '您的字典已成功更新',
        de: 'Ihre Wörterbücher wurden erfolgreich aktualisiert',
        ar: 'لقد تم تحديث قواميسك بنجاح',
        it: 'I tuoi dizionari sono stati aggiornati con successo',
        pt: 'Seus dicionários foram atualizados com sucesso',
        hi: 'आपके शब्दकोश सफलतापूर्वक अपडेट कर दिए गए हैं',
        tr: 'Sözlükleriniz başarıyla güncellendi',
        pl: 'Twoje słowniki zostały pomyślnie zaktualizowane',
        id: 'Kamus Anda telah berhasil diperbarui',
        vi: 'Từ điển của bạn đã được cập nhật thành công',
        uk: 'Ваші словники успішно оновлені',
        'he-IL': 'המילונים שלכם עודכנו בהצלחה',
      }),
      data: result,
    });

    if (dictionaryChanges.length > 0) {
      eventListener.sendDictionaryUpdate(dictionaryChanges);
    }

    const hasChanges =
      newDictionariesResult.length > 0 || updatedDictionariesResult.length > 0;

    // Trigger CI builds if configured (only if there were actual changes)
    if (project && hasChanges) {
      try {
        const fullProject = await projectService.getProjectById(project.id);
        await webhooksService.triggerAll(fullProject);

        // Auto-fill: queue a translation job for the pushed dictionaries when enabled
        if (fullProject.autoFill && isRedisReady()) {
          const projectLocales =
            fullProject.configuration?.internationalization?.locales ?? [];
          const defaultLocale =
            fullProject.configuration?.internationalization?.defaultLocale;
          const targetLocales = projectLocales.filter(
            (l) => l !== defaultLocale
          );

          if (targetLocales.length > 0) {
            const pushedDictionaryById = new Map(
              dictionaryChanges.map(({ dictionary }) => [
                String(dictionary.id),
                dictionary,
              ])
            );
            // Collect the IDs of all newly created and updated dictionaries
            const affectedIds = [
              ...newDictionariesResult
                .map((d) => d.id)
                .filter((id): id is string => !!id),
              ...updatedDictionariesResult
                .map((d) => d.id)
                .filter((id): id is string => !!id),
            ].filter((id) => {
              const locale = pushedDictionaryById.get(id)?.locale;

              // The other locales are translated from the source one
              return !locale || locale === defaultLocale;
            });
            const hasLocaleDictionary = affectedIds.some(
              (id) => pushedDictionaryById.get(id)?.locale
            );

            if (affectedIds.length > 0) {
              await addTranslationJob({
                dictionaryTargets: affectedIds.map((id) => {
                  const captured = editedSourceById.get(id);
                  const locale = pushedDictionaryById.get(id)?.locale;

                  // Re-translate only the nodes whose source (default-locale)
                  // value was just edited, on top of the missing-locale fill.
                  const editedContent =
                    defaultLocale && captured
                      ? getEditedContent(
                          toMultilingualContent(
                            captured.oldContent ?? undefined,
                            locale
                          ),
                          toMultilingualContent(captured.newContent, locale),
                          defaultLocale
                        )
                      : undefined;

                  const hasEditedContent =
                    !!editedContent && Object.keys(editedContent).length > 0;

                  return {
                    dictionaryId: id,
                    locales: targetLocales as Locale[],
                    ...(hasEditedContent ? { editedContent } : {}),
                  };
                }),
                projectId: String(project.id),
                userId: String(user.id),
                accessKeyId: request.session?.accessKeyId,
                mode: 'complete',
                // The other locales are pushed in their own requests
                ...(hasLocaleDictionary && {
                  delay: LOCALE_PUSH_SETTLE_MS,
                }),
              });
              logger.info(
                `Auto-fill triggered for ${affectedIds.length} dictionaries after push`
              );
            }
          }
        }
      } catch (error) {
        // Log error but don't fail the dictionary push
        logger.error(
          'Failed to trigger CI builds after dictionary push',
          error
        );
      }
    }

    return reply.send(responseData);
  } catch (error) {
    return ErrorHandler.handleAppErrorResponse(reply, error as AppError);
  }
};

export type UpdateDictionaryParam = { dictionaryId: string };
export type UpdateDictionaryBody = Partial<Dictionary>;
export type UpdateDictionaryResult = ResponseData<DictionaryAPI>;

/**
 * Updates an existing dictionary in the database.
 */
export const updateDictionary = async (
  request: ContractRequest<DictionaryRoutes['updateDictionary']>,
  reply: FastifyReply
): Promise<void> => {
  const { dictionaryId } = request.params;
  const { project } = request.session || {};
  const dictionaryData = request.body;

  if (!dictionaryData) {
    return ErrorHandler.handleGenericErrorResponse(
      reply,
      'DICTIONARY_DATA_NOT_FOUND'
    );
  }

  if (!project) {
    return ErrorHandler.handleGenericErrorResponse(
      reply,
      'PROJECT_NOT_DEFINED'
    );
  }

  // Optional: when re-assigning projects, the current one must stay included
  if (
    dictionaryData.projectIds &&
    !dictionaryData.projectIds.map(String).includes(String(project.id))
  ) {
    return ErrorHandler.handleGenericErrorResponse(
      reply,
      'DICTIONARY_PROJECT_MISMATCH'
    );
  }

  if (typeof dictionaryId === 'undefined') {
    return ErrorHandler.handleGenericErrorResponse(
      reply,
      'DICTIONARY_ID_NOT_FOUND'
    );
  }

  try {
    // Ownership comes from the stored dictionary, never from the request body
    const storedDictionary =
      await dictionaryService.getDictionaryById(dictionaryId);

    if (
      !storedDictionary.projectIds.map(String).includes(String(project.id)) ||
      !(await areProjectsInOrganization(
        dictionaryData.projectIds ?? [],
        String(project.organizationId)
      ))
    ) {
      return ErrorHandler.handleGenericErrorResponse(
        reply,
        'DICTIONARY_PROJECT_MISMATCH'
      );
    }

    assertEnvironmentAllowed(request.session, storedDictionary.environmentId);

    const {
      content,
      id: _id,
      environmentId: _environmentId,
      creatorId: _creatorId,
      versionList: _versionList,
      createdAt: _createdAt,
      updatedAt: _updatedAt,
      // Written by the source sync only
      sourceSync: _sourceSync,
      ...metadata
    } = dictionaryData;

    const isContentOnly = Object.values(metadata).every(
      (value) => value === undefined
    );

    assertPermission(request.session, 'dictionary:write', {
      translatedLocales:
        isContentOnly && content !== undefined
          ? getTranslatedLocales({
              previousContent: getLastContent(storedDictionary),
              nextContent: content,
              dictionaryLocale: storedDictionary.locale,
            })
          : undefined,
    });

    // New content is appended as a new version, never written over the
    // stored versioned map
    const versionedContent: VersionedContent | undefined =
      content === undefined
        ? undefined
        : new Map(storedDictionary.content).set(
            dictionaryService.incrementVersion(storedDictionary),
            { content }
          );

    const updatedDictionary = await dictionaryService.updateDictionaryById(
      dictionaryId,
      {
        ...(metadata as Partial<Dictionary>),
        ...(versionedContent && { content: versionedContent }),
      }
    );

    const apiResult = mapDictionaryToAPI(updatedDictionary);

    const responseData = formatResponse<DictionaryAPI>({
      message: t({
        en: 'Dictionary updated successfully',
        'en-GB': 'Dictionary updated successfully',
        fr: 'Dictionnaire mis à jour avec succès',
        es: 'Diccionario actualizado con éxito',
        ru: 'Словарь успешно обновлен',
        ja: '辞書が正常に更新されました',
        ko: '사전이 성공적으로 업데이트되었습니다',
        zh: '字典已成功更新',
        de: 'Wörterbuch erfolgreich aktualisiert',
        ar: 'تم تحديث القاموس بنجاح',
        it: 'Dizionario aggiornato con successo',
        pt: 'Dicionário atualizado com sucesso',
        hi: 'शब्दकोश सफलतापूर्वक अपडेट किया गया',
        tr: 'Sözlük başarıyla güncellendi',
        pl: 'Słownik został pomyślnie zaktualizowany',
        id: 'Kamus berhasil diperbarui',
        vi: 'Từ điển đã được cập nhật thành công',
        uk: 'Словарь успішно оновлено',
        'he-IL': 'המילון עודכן בהצלחה',
      }),
      description: t({
        en: 'Your dictionary has been updated successfully',
        'en-GB': 'Your dictionary has been updated successfully',
        fr: 'Votre dictionnaire a été mis à jour avec succès',
        es: 'Su diccionario ha sido actualizado con éxito',
        ru: 'Ваш словарь был успешно обновлен',
        ja: '辞書は正常に更新されました',
        ko: '사전이 성공적으로 업데이트되었습니다',
        zh: '您的字典已成功更新',
        de: 'Ihr Wörterbuch wurde erfolgreich aktualisiert',
        ar: 'لقد تم تحديث قاموسك بنجاح',
        it: 'Il tuo dizionario è stato aggiornato con successo',
        pt: 'Seu dicionário foi atualizado com sucesso',
        hi: 'आपका शब्दकोश सफलतापूर्वक अपडेट कर दिया गया है',
        tr: 'Sözlüğünüz başarıyla güncellendi',
        pl: 'Twój słownik został pomyślnie zaktualizowany',
        id: 'Kamus Anda telah berhasil diperbarui',
        vi: 'Từ điển của bạn đã được cập nhật thành công',
        uk: 'Ваш словник успішно оновлено',
        'he-IL': 'המילון שלכם עודכן בהצלחה',
      }),
      data: apiResult,
    });

    eventListener.sendDictionaryUpdate([
      {
        dictionary: apiResult,
        status: 'UPDATED',
      },
    ]);

    // Trigger CI builds if configured
    if (project) {
      try {
        const fullProject = await projectService.getProjectById(project.id);

        // Content edits of dictionaries declared in the codebase are committed
        // back to their `.content` file; the commit runs the git pipeline
        const isSourceSyncScheduled =
          content !== undefined &&
          (await scheduleDictionarySourceSync({
            project: fullProject,
            dictionary: updatedDictionary,
            userId: request.session?.user?.id
              ? String(request.session.user.id)
              : undefined,
          }));

        await webhooksService.triggerAll(fullProject, {
          skipGitPipeline: isSourceSyncScheduled,
        });
      } catch (error) {
        // Log error but don't fail the dictionary update
        logger.error(
          'Failed to trigger CI builds after dictionary update',
          error
        );
      }
    }

    return reply.send(responseData);
  } catch (error) {
    return ErrorHandler.handleAppErrorResponse(reply, error as AppError);
  }
};

export type DeleteDictionaryParam = { dictionaryId: string };
export type DeleteDictionaryResult = ResponseData<DictionaryAPI>;

/**
 * Deletes a dictionary from the database by its ID.
 */
export const deleteDictionary = async (
  request: FastifyRequest<{ Params: DeleteDictionaryParam }>,
  reply: FastifyReply
): Promise<void> => {
  const { dictionaryId } = request.params;

  if (!dictionaryId) {
    return ErrorHandler.handleGenericErrorResponse(
      reply,
      'DICTIONARY_ID_NOT_FOUND'
    );
  }

  try {
    const { project } = requireSession(request, 'project');
    assertPermission(request.session, 'dictionary:admin');

    const dictionaryToDelete =
      await dictionaryService.getDictionaryById(dictionaryId);

    if (!dictionaryToDelete.projectIds.includes(project.id)) {
      return ErrorHandler.handleGenericErrorResponse(
        reply,
        'DICTIONARY_PROJECT_MISMATCH'
      );
    }

    assertEnvironmentAllowed(request.session, dictionaryToDelete.environmentId);

    const undo = await saveDeletedItem(request.session, 'dictionary', () =>
      readStoredDocuments(DictionaryModel, [dictionaryId])
    );
    const deletedDictionary =
      await dictionaryService.deleteDictionaryById(dictionaryId);

    if (!deletedDictionary) {
      return ErrorHandler.handleGenericErrorResponse(
        reply,
        'DICTIONARY_NOT_FOUND',
        {
          dictionaryId,
        }
      );
    }

    logger.info(`Dictionary deleted: ${String(deletedDictionary.id)}`);

    const apiResult = mapDictionaryToAPI(deletedDictionary);

    const responseData = formatResponse<DictionaryAPI>({
      message: t({
        en: 'Dictionary deleted successfully',
        'en-GB': 'Dictionary deleted successfully',
        fr: 'Dictionnaire supprimé avec succès',
        es: 'Diccionario eliminado con éxito',
        ru: 'Словарь успешно удален',
        ja: '辞書が正常に削除されました',
        ko: '사전이 성공적으로 삭제되었습니다',
        zh: '字典已成功删除',
        de: 'Wörterbuch erfolgreich gelöscht',
        ar: 'تم حذف القاموس بنجاح',
        it: 'Dizionario eliminato con successo',
        pt: 'Dicionário excluído com sucesso',
        hi: 'शब्दकोश सफलतापूर्वक हटा दिया गया',
        tr: 'Sözlük başarıyla silindi',
        pl: 'Słownik został pomyślnie usunięty',
        id: 'Kamus berhasil dihapus',
        vi: 'Từ điển đã được xóa thành công',
        uk: 'Словарь успішно видалено',
        'he-IL': 'המילון נמחק בהצלחה',
      }),
      description: t({
        en: 'Your dictionary has been deleted successfully',
        'en-GB': 'Your dictionary has been deleted successfully',
        fr: 'Votre dictionnaire a été supprimé avec succès',
        es: 'Su diccionario ha sido eliminado con éxito',
        ru: 'Ваш словарь был успешно удален',
        ja: '辞書は正常に削除されました',
        ko: '사전이 성공적으로 삭제되었습니다',
        zh: '您的字典已成功删除',
        de: 'Ihr Wörterbuch wurde erfolgreich gelöscht',
        ar: 'لقد تم حذف قاموسك بنجاح',
        it: 'Il tuo dizionario è stato eliminato con successo',
        pt: 'Seu dicionário foi excluído com sucesso',
        hi: 'आपका शब्दकोश सफलतापूर्वक हटा दिया गया है',
        tr: 'Sözlüğünüz başarıyla silindi',
        pl: 'Twój słownik został pomyślnie usunięty',
        id: 'Kamus Anda telah berhasil dihapus',
        vi: 'Từ điển của bạn đã được xóa thành công',
        uk: 'Ваш словник успішно видалено',
        'he-IL': 'המילון שלכם נמחק בהצלחה',
      }),
      data: apiResult,
      undo,
    });

    eventListener.sendDictionaryUpdate([
      {
        dictionary: apiResult,
        status: 'DELETED',
      },
    ]);

    return reply.send(responseData);
  } catch (error) {
    return ErrorHandler.handleAppErrorResponse(reply, error as AppError);
  }
};

/**
 * Deletes several dictionaries of the project in one request, so the client
 * gets a single response. Ids already deleted are skipped, not an error.
 */
export const deleteDictionaries = async (
  request: ContractRequest<DictionaryRoutes['deleteDictionaries']>,
  reply: FastifyReply
): Promise<void> => {
  const { dictionaryIds } = request.body;

  try {
    const { project } = requireSession(request, 'project');
    assertPermission(request.session, 'dictionary:admin');

    let undo: UndoAPI | undefined;
    const deletedDictionaries = await dictionaryService.deleteDictionariesByIds(
      [...new Set(dictionaryIds)],
      project.id,
      getEnvironmentLimitsFilter(request.session),
      async (dictionaries) => {
        undo = await saveDeletedItem(request.session, 'dictionary', () =>
          readStoredDocuments(
            DictionaryModel,
            dictionaries.map(({ id }) => id)
          )
        );
      }
    );
    const deletedDictionariesAPI = deletedDictionaries.map((dictionary) =>
      mapDictionaryToAPI(dictionary)
    );

    logger.info(
      `Dictionaries deleted: ${deletedDictionariesAPI.map(({ id }) => id).join(', ')}`
    );

    const responseData = formatResponse<{ deletedIds: string[] }>({
      message: t({
        en: 'Dictionaries deleted successfully',
        'en-GB': 'Dictionaries deleted successfully',
        fr: 'Dictionnaires supprimés avec succès',
        es: 'Diccionarios eliminados con éxito',
        ru: 'Словари успешно удалены',
        ja: '辞書が正常に削除されました',
        ko: '사전이 성공적으로 삭제되었습니다',
        zh: '字典已成功删除',
        de: 'Wörterbücher erfolgreich gelöscht',
        ar: 'تم حذف القواميس بنجاح',
        it: 'Dizionari eliminati con successo',
        pt: 'Dicionários excluídos com sucesso',
        hi: 'शब्दकोश सफलतापूर्वक हटा दिए गए',
        tr: 'Sözlükler başarıyla silindi',
        pl: 'Słowniki zostały pomyślnie usunięte',
        id: 'Kamus berhasil dihapus',
        vi: 'Các từ điển đã được xóa thành công',
        uk: 'Словники успішно видалено',
        'he-IL': 'המילונים נמחקו בהצלחה',
      }),
      description: t({
        en: 'The selected dictionaries have been deleted',
        'en-GB': 'The selected dictionaries have been deleted',
        fr: 'Les dictionnaires sélectionnés ont été supprimés',
        es: 'Los diccionarios seleccionados han sido eliminados',
        ru: 'Выбранные словари были удалены',
        ja: '選択した辞書は削除されました',
        ko: '선택한 사전이 삭제되었습니다',
        zh: '所选字典已被删除',
        de: 'Die ausgewählten Wörterbücher wurden gelöscht',
        ar: 'تم حذف القواميس المحددة',
        it: 'I dizionari selezionati sono stati eliminati',
        pt: 'Os dicionários selecionados foram excluídos',
        hi: 'चयनित शब्दकोश हटा दिए गए हैं',
        tr: 'Seçilen sözlükler silindi',
        pl: 'Wybrane słowniki zostały usunięte',
        id: 'Kamus yang dipilih telah dihapus',
        vi: 'Các từ điển đã chọn đã bị xóa',
        uk: 'Вибрані словники видалено',
        'he-IL': 'המילונים שנבחרו נמחקו',
      }),
      data: { deletedIds: deletedDictionariesAPI.map(({ id }) => id) },
      undo,
    });

    if (deletedDictionariesAPI.length > 0) {
      eventListener.sendDictionaryUpdate(
        deletedDictionariesAPI.map((dictionary) => ({
          dictionary,
          status: 'DELETED',
        }))
      );
    }

    return reply.send(responseData);
  } catch (error) {
    return ErrorHandler.handleAppErrorResponse(reply, error as AppError);
  }
};
