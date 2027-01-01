import {
  type AIConfig,
  type AIOptions,
  type ChatCompletionRequestMessage,
  type ComponentContext,
  getAIConfig,
  toAITokenUsage,
} from '@intlayer/ai';
import type {
  AIRoutes,
  AIOptions as ContractAIOptions,
} from '@intlayer/backend-contract/ai';
import type { Locale } from '@intlayer/types/allLocales';
import type { KeyPath } from '@intlayer/types/keyPath';
import { logger } from '@logger';
import { DiscussionModel } from '@schemas/discussion.schema';
import {
  getAICreditBalance,
  getAICreditDailyUsage,
} from '@services/aiCredit.service';
import { getAIUsageReport } from '@services/aiUsageReport.service';
import { createComponentContextLoader } from '@services/componentContext.service';
import {
  findDictionaries,
  getDictionariesByTags,
} from '@services/dictionary.service';
import { getProjectGlossary } from '@services/glossary.service';
import * as tagService from '@services/tag.service';
import { getTagsByKeys } from '@services/tag.service';
import {
  chargeAICredits,
  prepareAICreditMeter,
} from '@utils/AI/aiCreditMetering';
import * as askDocQuestionUtil from '@utils/AI/askDocQuestion/askDocQuestion';
import * as auditContentDeclarationUtil from '@utils/AI/auditDictionary';
import * as auditContentDeclarationFieldUtil from '@utils/AI/auditDictionaryField';
import * as auditContentDeclarationMetadataUtil from '@utils/AI/auditDictionaryMetadata';
import * as auditTagUtil from '@utils/AI/auditTag';
import * as autocompleteUtil from '@utils/AI/autocomplete';
import * as chatUtil from '@utils/AI/chat';
import {
  getChatSession,
  getDiscussionFilter,
  getDiscussionSession,
} from '@utils/AI/chat/chatAccess';
import {
  applyApprovedChange,
  type ClientAction,
  createSessionTools,
} from '@utils/AI/chat/sessionTools';
import * as customQueryUtil from '@utils/AI/customQuery';
import { getProjectAIOptions } from '@utils/AI/getProjectAIOptions';
import { assertProjectAIAccess } from '@utils/AI/projectAIAccess';
import * as translateJSONUtil from '@utils/AI/translateJSON';
import { parseAICreditUsageDays } from '@utils/aiCredits';
import type { ContractRequest } from '@utils/contract/registerContractRoutes';
import { AppError, ErrorHandler, GenericError } from '@utils/errors';
import {
  type DiscussionFiltersParams,
  getDiscussionFiltersAndPagination,
} from '@utils/filtersAndPagination/getDiscussionFiltersAndPagination';
import { withStableOrder } from '@utils/filtersAndPagination/withStableOrder';
import { hasPermission } from '@utils/permissions';
import {
  formatPaginatedResponse,
  formatResponse,
  type PaginatedResponse,
  type ResponseData,
} from '@utils/responseData';
import {
  assertPermission,
  assertProjectInOrganization,
  requireSession,
} from '@utils/sessionGuards';
import type { FastifyReply, FastifyRequest } from 'fastify';
import { Types } from 'mongoose';
import type {
  AICreditBalance,
  AICreditDailyUsage,
  AIUsageReport,
} from '@/types/aiCreditUsage.types';
import type { AIStats } from '@/types/aiStats.types';
import type { Dictionary } from '@/types/dictionary.types';
import type { DiscussionAPI } from '@/types/discussion.types';
import type { Tag, TagAPI } from '@/types/tag.types';

/**
 * Validated client AI options → `@intlayer/ai` options. The contract keeps
 * provider options loose (they come from the AI SDKs); `getAIConfig` merges
 * them with the project and default options and resolves the provider.
 */
const toAIOptions = (
  aiOptions: ContractAIOptions | undefined
): AIOptions | undefined => aiOptions as AIOptions | undefined;

export type {
  AIConfig,
  AIOptions,
  AIProvider,
  ChatCompletionRequestMessage,
} from '@intlayer/ai';

type ReplaceAIConfigByOptions<T> = Omit<T, 'aiConfig'> & {
  aiOptions?: AIOptions;
};

export type CustomQueryBody =
  ReplaceAIConfigByOptions<customQueryUtil.CustomQueryOptions> & {
    tagsKeys?: string[];
    applicationContext?: string;
  };
export type CustomQueryResult =
  ResponseData<customQueryUtil.CustomQueryResultData>;

export const customQuery = async (
  request: ContractRequest<AIRoutes['customQuery']>,
  reply: FastifyReply
): Promise<void> => {
  const { aiOptions, tagsKeys, ...rest } = request.body;
  const { user, project, organization } = request.session || {};

  const projectAIOptions = await getProjectAIOptions(project);

  let aiConfig: AIConfig;
  try {
    aiConfig = await getAIConfig(
      {
        userOptions: toAIOptions(aiOptions),
        projectOptions: projectAIOptions,
        defaultOptions: customQueryUtil.aiDefaultOptions,
        accessType: ['registered_user', 'apiKey'],
      },
      !!user
    );
  } catch (_error) {
    return ErrorHandler.handleGenericErrorResponse(reply, 'AI_ACCESS_DENIED');
  }

  try {
    const creditMeter = await prepareAICreditMeter({
      organization,
      project,
      user,
      accessKeyId: request.session?.accessKeyId,
      feature: 'custom_query',
      aiOptionSources: [
        customQueryUtil.aiDefaultOptions,
        projectAIOptions,
        toAIOptions(aiOptions),
      ],
    });

    const auditResponse = await customQueryUtil.customQuery({
      ...rest,
      // AI SDK messages: the contract checks the array, the SDK its content
      messages: rest.messages as customQueryUtil.CustomQueryOptions['messages'],
      aiConfig,
    });

    await chargeAICredits(
      creditMeter,
      auditResponse ? [auditResponse.tokenUsage] : [],
      aiConfig
    );

    if (!auditResponse) {
      return ErrorHandler.handleGenericErrorResponse(reply, 'QUERY_FAILED');
    }

    const responseData = formatResponse<customQueryUtil.CustomQueryResultData>({
      data: auditResponse,
    });

    return reply.send(responseData);
  } catch (error) {
    return ErrorHandler.handleAppErrorResponse(reply, error as AppError);
  }
};

export type TranslateJSONBody = Omit<
  ReplaceAIConfigByOptions<translateJSONUtil.TranslateJSONOptions<JSON>>,
  'tags'
> & {
  tagsKeys?: string[];
};
export type TranslateJSONResult = ResponseData<
  translateJSONUtil.TranslateJSONResultData<JSON>
>;

/**
 * Reads the component of a dictionary of the session project from its
 * connected repository. The dictionary is resolved on the server, so a client
 * cannot ask for an arbitrary repository file.
 */
const getDictionaryComponentContext = async (
  session: FastifyRequest['session'],
  dictionaryId: string | undefined
): Promise<ComponentContext | undefined> => {
  const { project, user, roles } = session ?? {};

  if (!project || !user || !dictionaryId) return undefined;
  if (!Types.ObjectId.isValid(dictionaryId)) return undefined;

  const [dictionary] = await findDictionaries(
    { _id: new Types.ObjectId(dictionaryId), projectIds: project.id },
    0,
    1,
    undefined,
    false
  );

  if (
    !dictionary ||
    !hasPermission(
      roles ?? [],
      'dictionary:read'
    )({ ...session, targetDictionaries: [dictionary] })
  ) {
    return undefined;
  }

  return createComponentContextLoader(project, String(user.id))(dictionary);
};

export const translateJSON = async (
  request: ContractRequest<AIRoutes['translateJSON']>,
  reply: FastifyReply
): Promise<void> => {
  const { project, user, organization } = request.session || {};
  const {
    aiOptions,
    tagsKeys,
    dictionaryId,
    componentContext,
    glossary,
    ...rest
  } = request.body;

  const projectAIOptions = await getProjectAIOptions(project);

  let aiConfig: AIConfig;
  try {
    aiConfig = await getAIConfig(
      {
        userOptions: toAIOptions(aiOptions),
        projectOptions: projectAIOptions,
        defaultOptions: translateJSONUtil.aiDefaultOptions,
        accessType: ['registered_user', 'apiKey'],
      },
      !!user
    );
  } catch (_error) {
    return ErrorHandler.handleGenericErrorResponse(reply, 'AI_ACCESS_DENIED');
  }

  try {
    assertProjectAIAccess(request.session, 'dictionary:write', {
      translatedLocales: [request.body.outputLocale],
    });

    const creditMeter = await prepareAICreditMeter({
      organization,
      project,
      user,
      accessKeyId: request.session?.accessKeyId,
      feature: 'translate_json',
      aiOptionSources: [
        translateJSONUtil.aiDefaultOptions,
        projectAIOptions,
        toAIOptions(aiOptions),
      ],
    });

    let tags: Tag[] = [];

    if (project?.organizationId && tagsKeys) {
      tags = await getTagsByKeys(tagsKeys, project.organizationId);
    }

    const auditResponse = await translateJSONUtil.translateJSON<any>({
      ...rest,
      aiConfig,
      applicationContext:
        aiOptions?.applicationContext ??
        rest.applicationContext ??
        project?.configuration?.ai?.applicationContext,
      componentContext:
        componentContext ??
        (await getDictionaryComponentContext(request.session, dictionaryId)),
      tags,
      glossary: project
        ? await getProjectGlossary(project, glossary)
        : glossary,
    });

    await chargeAICredits(
      creditMeter,
      auditResponse ? [auditResponse.tokenUsage] : [],
      aiConfig
    );

    if (!auditResponse) {
      return ErrorHandler.handleGenericErrorResponse(reply, 'AUDIT_FAILED');
    }

    const responseData = formatResponse<
      translateJSONUtil.TranslateJSONResultData<any>
    >({
      data: auditResponse,
    });

    return reply.send(responseData);
  } catch (error) {
    return ErrorHandler.handleAppErrorResponse(reply, error as AppError);
  }
};

export type AuditContentDeclarationBody = {
  aiOptions?: AIOptions;
  locales: Locale[];
  defaultLocale: Locale;
  fileContent: string;
  filePath?: string;
  tagsKeys?: string[];
};
export type AuditContentDeclarationResult =
  ResponseData<auditContentDeclarationUtil.AuditFileResultData>;

/**
 * Retrieves a list of dictionaries based on filters and pagination.
 */
export const auditContentDeclaration = async (
  request: ContractRequest<AIRoutes['auditContentDeclaration']>,
  reply: FastifyReply
): Promise<void> => {
  const { project, user, organization } = request.session || {};
  const { fileContent, filePath, aiOptions, locales, defaultLocale, tagsKeys } =
    request.body;

  const projectAIOptions = await getProjectAIOptions(project);

  let aiConfig: AIConfig;
  try {
    aiConfig = await getAIConfig(
      {
        userOptions: toAIOptions(aiOptions),
        projectOptions: projectAIOptions,
        defaultOptions: auditContentDeclarationUtil.aiDefaultOptions,
        accessType: ['registered_user', 'apiKey'],
      },
      !!user
    );
  } catch (_error) {
    return ErrorHandler.handleGenericErrorResponse(reply, 'AI_ACCESS_DENIED');
  }

  try {
    assertProjectAIAccess(request.session, 'dictionary:write');

    const creditMeter = await prepareAICreditMeter({
      organization,
      project,
      user,
      accessKeyId: request.session?.accessKeyId,
      feature: 'audit_dictionary',
      aiOptionSources: [
        auditContentDeclarationUtil.aiDefaultOptions,
        projectAIOptions,
        toAIOptions(aiOptions),
      ],
    });

    let tags: Tag[] = [];

    if (project?.organizationId) {
      tags = await getTagsByKeys(tagsKeys ?? [], project.organizationId);
    }

    const auditResponse = await auditContentDeclarationUtil.auditDictionary({
      fileContent,
      filePath,
      aiConfig,
      applicationContext: aiOptions?.applicationContext,
      locales,
      defaultLocale,
      tags,
    });

    await chargeAICredits(
      creditMeter,
      auditResponse ? [auditResponse.tokenUsage] : [],
      aiConfig
    );

    if (!auditResponse) {
      return ErrorHandler.handleGenericErrorResponse(reply, 'AUDIT_FAILED');
    }

    const responseData =
      formatResponse<auditContentDeclarationUtil.AuditFileResultData>({
        data: auditResponse,
      });

    return reply.send(responseData);
  } catch (error) {
    return ErrorHandler.handleAppErrorResponse(reply, error as AppError);
  }
};

export type AuditContentDeclarationFieldBody = {
  aiOptions?: AIOptions;
  locales: Locale[];
  fileContent: string;
  filePath?: string;
  tagsKeys?: string[];
  keyPath: KeyPath[];
};
export type AuditContentDeclarationFieldResult =
  ResponseData<auditContentDeclarationFieldUtil.AuditDictionaryFieldResultData>;

/**
 * Retrieves a list of dictionaries based on filters and pagination.
 */
export const auditContentDeclarationField = async (
  request: ContractRequest<AIRoutes['auditContentDeclarationField']>,
  reply: FastifyReply
): Promise<void> => {
  const { project, user, organization } = request.session || {};
  const { fileContent, aiOptions, locales, tagsKeys, keyPath } = request.body;

  const projectAIOptions = await getProjectAIOptions(project);

  let aiConfig: AIConfig;
  try {
    aiConfig = await getAIConfig(
      {
        userOptions: toAIOptions(aiOptions),
        projectOptions: projectAIOptions,
        defaultOptions: auditContentDeclarationFieldUtil.aiDefaultOptions,
        accessType: ['registered_user', 'apiKey'],
      },
      !!user
    );
  } catch (_error) {
    return ErrorHandler.handleGenericErrorResponse(reply, 'AI_ACCESS_DENIED');
  }

  try {
    // Reviews a text: open to whoever may translate one
    assertProjectAIAccess(request.session, 'dictionary:write', {
      translatedLocales: [],
    });

    const creditMeter = await prepareAICreditMeter({
      organization,
      project,
      user,
      accessKeyId: request.session?.accessKeyId,
      feature: 'audit_dictionary_field',
      aiOptionSources: [
        auditContentDeclarationFieldUtil.aiDefaultOptions,
        projectAIOptions,
        toAIOptions(aiOptions),
      ],
    });

    let tags: Tag[] = [];

    if (project?.organizationId) {
      tags = await getTagsByKeys(tagsKeys ?? [], project.organizationId);
    }

    const auditResponse =
      await auditContentDeclarationFieldUtil.auditDictionaryField({
        fileContent,
        aiConfig,
        applicationContext: aiOptions?.applicationContext,
        locales,
        tags,
        keyPath,
      });

    await chargeAICredits(
      creditMeter,
      auditResponse ? [auditResponse.tokenUsage] : [],
      aiConfig
    );

    if (!auditResponse) {
      return ErrorHandler.handleGenericErrorResponse(reply, 'AUDIT_FAILED');
    }

    const responseData =
      formatResponse<auditContentDeclarationFieldUtil.AuditDictionaryFieldResultData>(
        {
          data: auditResponse,
        }
      );

    return reply.send(responseData);
  } catch (error) {
    return ErrorHandler.handleAppErrorResponse(reply, error as AppError);
  }
};

export type AuditContentDeclarationMetadataBody = {
  aiOptions?: AIOptions;
  fileContent: string;
};

export type AuditContentDeclarationMetadataResult =
  ResponseData<auditContentDeclarationMetadataUtil.AuditFileResultData>;

/**
 * Retrieves a list of dictionaries based on filters and pagination.
 */
export const auditContentDeclarationMetadata = async (
  request: ContractRequest<AIRoutes['auditContentDeclarationMetadata']>,
  reply: FastifyReply
): Promise<void> => {
  const { organization, project, user } = request.session || {};
  const { fileContent, aiOptions } = request.body;

  let aiConfig: AIConfig;
  try {
    aiConfig = await getAIConfig(
      {
        userOptions: toAIOptions(aiOptions),
        defaultOptions: auditContentDeclarationMetadataUtil.aiDefaultOptions,
        accessType: ['registered_user', 'apiKey'],
      },
      !!user
    );
  } catch (_error) {
    return ErrorHandler.handleGenericErrorResponse(reply, 'AI_ACCESS_DENIED');
  }

  try {
    assertProjectAIAccess(request.session, 'dictionary:write');

    const creditMeter = await prepareAICreditMeter({
      organization,
      project,
      user,
      accessKeyId: request.session?.accessKeyId,
      feature: 'audit_dictionary_metadata',
      aiOptionSources: [
        auditContentDeclarationMetadataUtil.aiDefaultOptions,
        toAIOptions(aiOptions),
      ],
    });

    const tags: Tag[] = await tagService.findTags(
      {
        organizationId: organization?.id,
      },
      0,
      1000
    );

    const auditResponse =
      await auditContentDeclarationMetadataUtil.auditDictionaryMetadata({
        fileContent,
        aiConfig,
        applicationContext: aiOptions?.applicationContext,
        tags,
      });

    await chargeAICredits(
      creditMeter,
      auditResponse ? [auditResponse.tokenUsage] : [],
      aiConfig
    );

    if (!auditResponse) {
      return ErrorHandler.handleGenericErrorResponse(reply, 'AUDIT_FAILED');
    }

    const responseData =
      formatResponse<auditContentDeclarationMetadataUtil.AuditFileResultData>({
        data: auditResponse,
      });

    return reply.send(responseData);
  } catch (error) {
    return ErrorHandler.handleAppErrorResponse(reply, error as AppError);
  }
};

export type AuditTagBody = {
  aiOptions?: AIOptions;
  tag: TagAPI;
};
export type AuditTagResult = ResponseData<auditTagUtil.TranslateJSONResultData>;

/**
 * Retrieves a list of dictionaries based on filters and pagination.
 */
export const auditTag = async (
  request: ContractRequest<AIRoutes['auditTag']>,
  reply: FastifyReply
): Promise<void> => {
  const { project, user, organization } = request.session || {};
  const { aiOptions, tag } = request.body;

  const projectAIOptions = await getProjectAIOptions(project);

  let aiConfig: AIConfig;
  try {
    aiConfig = await getAIConfig(
      {
        userOptions: toAIOptions(aiOptions),
        projectOptions: projectAIOptions,
        defaultOptions: auditTagUtil.aiDefaultOptions,
        accessType: ['registered_user', 'apiKey'],
      },
      !!user
    );
  } catch (_error) {
    return ErrorHandler.handleGenericErrorResponse(reply, 'AI_ACCESS_DENIED');
  }

  try {
    assertProjectAIAccess(request.session, 'tag:write', {
      targetTags: [{ projectId: request.session?.project?.id }],
    });

    const creditMeter = await prepareAICreditMeter({
      organization,
      project,
      user,
      accessKeyId: request.session?.accessKeyId,
      feature: 'audit_tag',
      aiOptionSources: [
        auditTagUtil.aiDefaultOptions,
        projectAIOptions,
        toAIOptions(aiOptions),
      ],
    });

    let dictionaries: Dictionary[] = [];
    if (project?.organizationId) {
      dictionaries = await getDictionariesByTags([tag.key], project.id);
    }

    const auditResponse = await auditTagUtil.auditTag({
      aiConfig,
      dictionaries,
      tag,
      applicationContext: aiOptions?.applicationContext,
    });

    await chargeAICredits(
      creditMeter,
      auditResponse ? [auditResponse.tokenUsage] : [],
      aiConfig
    );

    if (!auditResponse) {
      return ErrorHandler.handleGenericErrorResponse(reply, 'AUDIT_FAILED');
    }

    const responseData = formatResponse<auditTagUtil.TranslateJSONResultData>({
      data: auditResponse,
    });

    return reply.send(responseData);
  } catch (error) {
    return ErrorHandler.handleAppErrorResponse(reply, error as AppError);
  }
};

/**
 * Whether an AI provider call failed because of its credentials
 * (e.g. revoked or invalid API key), from the SDK `APICallError` status code.
 */
const isAIAuthenticationError = (error: unknown): boolean => {
  const statusCode =
    typeof error === 'object' && error !== null && 'statusCode' in error
      ? (error as { statusCode?: unknown }).statusCode
      : undefined;

  if (statusCode === 401 || statusCode === 403) return true;

  const errorMessage = error instanceof Error ? error.message : String(error);

  return /\b401\b|incorrect api key|invalid x-api-key|invalid api key/i.test(
    errorMessage
  );
};

export type AskDocQuestionBody = {
  messages: ChatCompletionRequestMessage[];
  discussionId: string;
  pageUrl?: string;
};
export type AskDocQuestionResult =
  ResponseData<askDocQuestionUtil.AskDocQuestionResult>;

export const askDocQuestion = async (
  request: ContractRequest<AIRoutes['ask']>,
  reply: FastifyReply
): Promise<void> => {
  const { messages = [], discussionId, pageUrl } = request.body;
  const session = getDiscussionSession(request.session);
  const { user, project, organization } = session ?? {};

  // Hijack response
  reply.hijack();

  // Copy all Fastify-managed headers (including CORS) to the raw response
  // immediately after hijacking, before any early returns.
  const headers = reply.getHeaders();
  for (const [key, value] of Object.entries(headers)) {
    if (value !== undefined) {
      reply.raw.setHeader(key, value);
    }
  }

  const projectAIOptions = await getProjectAIOptions(project);

  let aiConfig: AIConfig;

  // Wrap EVERYTHING in a main try/catch block
  // Auth Check
  try {
    aiConfig = await getAIConfig(
      {
        userOptions: {
          temperature: 0.2,
        },
        projectOptions: projectAIOptions,
        accessType: ['public'],
      },
      !!user
    );
  } catch (error) {
    console.error(error);

    // Manually handle this specific error case
    const errorPayload = {
      code: 'AI_ACCESS_DENIED',
      title: 'Access Denied',
      message: 'Unable to configure AI access.',
    };
    reply.raw.write(`event: error\ndata: ${JSON.stringify(errorPayload)}\n\n`);

    reply.raw.end();
    return;
  }

  try {
    // Set Stream Headers & Flush
    reply.raw.setHeader('Content-Type', 'text/event-stream; charset=utf-8');
    reply.raw.setHeader('Cache-Control', 'no-cache, no-transform');
    reply.raw.setHeader('Connection', 'keep-alive');
    reply.raw.setHeader('X-Accel-Buffering', 'no');

    if (reply.raw.flushHeaders) {
      reply.raw.flushHeaders();
    }

    reply.raw.write(': connected\n\n');

    // Execute AI Logic (Awaited properly)
    // This is where 'generateEmbedding' or 'streamText' will throw
    const fullResponse = await askDocQuestionUtil.askDocQuestion(
      messages,
      aiConfig,
      {
        pageUrl,
        onMessage: (chunk) => {
          if (!reply.raw.writableEnded) {
            reply.raw.write(`data: ${JSON.stringify({ chunk })}\n\n`);
          }
        },
        onReasoning: (reasoning) => {
          if (!reply.raw.writableEnded) {
            reply.raw.write(`data: ${JSON.stringify({ reasoning })}\n\n`);
          }
        },
      }
    );

    // Persist Discussion (Only on success)
    const reversedMessages = [...messages].reverse();
    const lastUserMessageContent = reversedMessages.find(
      (message) => message.role === 'user'
    )?.content;
    const lastUserMessageNbWords =
      typeof lastUserMessageContent === 'string'
        ? lastUserMessageContent.split(' ').length
        : 0;

    if (lastUserMessageNbWords >= 2 || messages.length >= 2) {
      const updatePayload: any = {
        discussionId,
        type: 'doc',
        messages: [
          ...messages.map((msg) => ({
            role: msg.role,
            content: msg.content,
            timestamp: msg.timestamp ?? new Date(),
          })),
          {
            role: 'assistant',
            content: fullResponse.response,
            relatedFiles: fullResponse.relatedFiles,
            timestamp: new Date(),
          },
        ],
      };

      if (user?.id) updatePayload.userId = user.id;
      if (project?.id) updatePayload.projectId = project.id;
      if (organization?.id) updatePayload.organizationId = organization.id;

      await DiscussionModel.findOneAndUpdate(
        getDiscussionFilter(discussionId, session),
        { $set: updatePayload },
        { upsert: true, returnDocument: 'after' }
      ).catch((error) => {
        logger.error('Discussion not saved', { discussionId, error });
      });
    }

    // Send Completion Event
    if (!reply.raw.writableEnded) {
      reply.raw.write(
        `data: ${JSON.stringify({ done: true, response: fullResponse })}\n\n`
      );
      reply.raw.end();
    }
  } catch (err) {
    // -------------------------------------------------------------------------
    // CENTRALIZED ERROR CATCHER
    // -------------------------------------------------------------------------
    const errorMessage = err instanceof Error ? err.message : String(err);
    const errorStack = err instanceof Error ? err.stack : undefined;

    // Log the full error to your backend console
    logger.error('AI Stream Error Caught:', {
      message: errorMessage,
      stack: errorStack,
    });

    const isAuthError = isAIAuthenticationError(err);

    // Format error for Frontend
    const errorPayload = {
      code: isAuthError ? 'AI_AUTH_ERROR' : 'AI_STREAM_ERROR',
      title: isAuthError ? 'AI Configuration Error' : 'Generation Failed',
      message: errorMessage,
    };

    // Send error event to client
    if (!reply.raw.writableEnded) {
      reply.raw.write(
        `event: error\ndata: ${JSON.stringify(errorPayload)}\n\n`
      );
      reply.raw.end();
    }
  }
};

export type ChatBody = {
  messages: ChatCompletionRequestMessage[];
  discussionId: string;
};
export type ChatResult = ResponseData<chatUtil.ChatResultData>;

export const chat = async (
  request: ContractRequest<AIRoutes['chat']>,
  reply: FastifyReply
): Promise<void> => {
  const { messages = [], discussionId, approvedChange } = request.body;
  // The assistant never reaches further than the session allows
  const session = getChatSession(request.session);
  const discussionSession = getDiscussionSession(session);
  const { user, project, organization } = session ?? {};

  reply.hijack();

  const headers = reply.getHeaders();
  for (const [key, value] of Object.entries(headers)) {
    if (value !== undefined) {
      reply.raw.setHeader(key, value);
    }
  }

  try {
    if (!session) throw new GenericError('PERMISSION_DENIED');

    const projectAIOptions = await getProjectAIOptions(project);

    let aiConfig: AIConfig;
    try {
      aiConfig = await getAIConfig(
        {
          userOptions: {},
          projectOptions: projectAIOptions,
          accessType: ['registered_user'],
        },
        !!user
      );
    } catch (error) {
      console.error(error);

      const errorPayload = {
        code: 'AI_ACCESS_DENIED',
        title: 'Access Denied',
        message: 'Unable to configure AI access.',
      };
      reply.raw.write(
        `event: error\ndata: ${JSON.stringify(errorPayload)}\n\n`
      );
      reply.raw.end();
      return;
    }

    // Throws AI_CONFIGURATION_REQUIRED / AI_CREDITS_EXHAUSTED, streamed by the catch below
    const creditMeter = await prepareAICreditMeter({
      organization,
      project,
      user,
      accessKeyId: request.session?.accessKeyId,
      feature: 'chat',
      aiOptionSources: [projectAIOptions],
    });

    reply.raw.setHeader('Content-Type', 'text/event-stream; charset=utf-8');
    reply.raw.setHeader('Cache-Control', 'no-cache, no-transform');
    reply.raw.setHeader('Connection', 'keep-alive');
    reply.raw.setHeader('X-Accel-Buffering', 'no');

    if (reply.raw.flushHeaders) {
      reply.raw.flushHeaders();
    }

    reply.raw.write(': connected\n\n');

    const sessionToolsOptions = {
      session,
      onAction: (action: ClientAction) => {
        if (!reply.raw.writableEnded) {
          reply.raw.write(`data: ${JSON.stringify({ action })}\n\n`);
        }
      },
    };

    const modelMessages: ChatCompletionRequestMessage[] = [...messages];

    if (approvedChange) {
      const result = await applyApprovedChange(
        sessionToolsOptions,
        approvedChange
      );

      modelMessages.push({
        role: 'user',
        content: `[Approved change] ${approvedChange.tool} ran with ${JSON.stringify(approvedChange.input)}. Result: ${result}`,
      });
    }

    const { result: fullResponse, stepUsages } = await chatUtil.chat(
      modelMessages,
      aiConfig,
      {
        tools: createSessionTools(sessionToolsOptions),
        onMessage: (chunk) => {
          if (!reply.raw.writableEnded) {
            reply.raw.write(`data: ${JSON.stringify({ chunk })}\n\n`);
          }
        },
      }
    );

    await chargeAICredits(creditMeter, stepUsages, aiConfig);

    const reversedMessages = [...messages].reverse();
    const lastUserMessageContent = reversedMessages.find(
      (message) => message.role === 'user'
    )?.content;
    const lastUserMessageNbWords =
      typeof lastUserMessageContent === 'string'
        ? lastUserMessageContent.split(' ').length
        : 0;

    if (lastUserMessageNbWords >= 2 || messages.length >= 2) {
      const updatePayload: any = {
        discussionId,
        type: 'dashboard',
        messages: [
          ...messages.map((msg) => ({
            role: msg.role,
            content: msg.content,
            timestamp: msg.timestamp ?? new Date(),
          })),
          {
            role: 'assistant',
            content: fullResponse.response,
            timestamp: new Date(),
          },
        ],
      };

      if (discussionSession) {
        const { user, project, organization } = discussionSession;

        updatePayload.userId = user.id;
        if (project?.id) updatePayload.projectId = project.id;
        if (organization?.id) updatePayload.organizationId = organization.id;
      }
      if (fullResponse.tokenUsage)
        updatePayload.tokenUsage = fullResponse.tokenUsage;
      if (fullResponse.aiModel) updatePayload.aiModel = fullResponse.aiModel;

      await DiscussionModel.findOneAndUpdate(
        getDiscussionFilter(discussionId, discussionSession),
        { $set: updatePayload },
        { upsert: true, returnDocument: 'after' }
      );
    }

    if (!reply.raw.writableEnded) {
      reply.raw.write(
        `data: ${JSON.stringify({ done: true, response: fullResponse })}\n\n`
      );
      reply.raw.end();
    }
  } catch (err) {
    const errorMessage = err instanceof Error ? err.message : String(err);
    const errorStack = err instanceof Error ? err.stack : undefined;

    logger.error('AI Chat Stream Error:', {
      message: errorMessage,
      stack: errorStack,
    });

    const isAuthError = isAIAuthenticationError(err);

    const errorPayload =
      err instanceof AppError
        ? { code: err.errorKey, title: err.title, message: err.message }
        : {
            code: isAuthError ? 'AI_AUTH_ERROR' : 'AI_STREAM_ERROR',
            title: isAuthError ? 'AI Configuration Error' : 'Generation Failed',
            message: errorMessage,
          };

    if (!reply.raw.writableEnded) {
      reply.raw.write(
        `event: error\ndata: ${JSON.stringify(errorPayload)}\n\n`
      );
      reply.raw.end();
    }
  }
};

export type AutocompleteBody = {
  text: string;
  aiOptions?: AIOptions;
  contextBefore?: string;
  currentLine?: string;
  contextAfter?: string;
};

export type AutocompleteResponse = ResponseData<{
  autocompletion: string;
}>;

export const autocomplete = async (
  request: ContractRequest<AIRoutes['autocomplete']>,
  reply: FastifyReply
): Promise<void> => {
  const { user, project, organization } = request.session || {};

  const projectAIOptions = await getProjectAIOptions(project);

  try {
    const { text, aiOptions, contextBefore, currentLine, contextAfter } =
      request.body;

    let aiConfig: AIConfig;
    try {
      aiConfig = await getAIConfig(
        {
          userOptions: toAIOptions(aiOptions),
          projectOptions: projectAIOptions,
          defaultOptions: autocompleteUtil.aiDefaultOptions,
          accessType: ['public'],
        },
        !!user
      );
    } catch (_error) {
      return ErrorHandler.handleGenericErrorResponse(reply, 'AI_ACCESS_DENIED');
    }

    const creditMeter = await prepareAICreditMeter({
      organization,
      project,
      user,
      accessKeyId: request.session?.accessKeyId,
      feature: 'autocomplete',
      aiOptionSources: [
        autocompleteUtil.aiDefaultOptions,
        projectAIOptions,
        toAIOptions(aiOptions),
      ],
    });

    const response = (await autocompleteUtil.autocomplete({
      text,
      aiConfig,
      applicationContext: aiOptions?.applicationContext,
      contextBefore,
      currentLine,
      contextAfter,
    })) ?? {
      autocompletion: '',
      tokenUsed: 0,
      tokenUsage: toAITokenUsage(undefined),
    };

    await chargeAICredits(creditMeter, [response.tokenUsage], aiConfig);

    const responseData =
      formatResponse<autocompleteUtil.AutocompleteFileResultData>({
        data: response,
      });

    return reply.send(responseData);
  } catch (error) {
    return ErrorHandler.handleAppErrorResponse(reply, error as AppError);
  }
};

export type GetDiscussionsParams =
  | ({
      page?: string | number;
      pageSize?: string | number;
      includeMessages?: 'true' | 'false';
    } & DiscussionFiltersParams)
  | undefined;

export type GetDiscussionsResult = PaginatedResponse<DiscussionAPI>;

/**
 * Retrieves a list of discussions with filters and pagination.
 * Only the owner or admins can access. By default, users only see their own.
 */
export const getDiscussions = async (
  request: ContractRequest<AIRoutes['getDiscussions']>,
  reply: FastifyReply
): Promise<void> => {
  const { user, roles } = request.session || {};
  const { filters, sortOptions, pageSize, skip, page, getNumberOfPages } =
    getDiscussionFiltersAndPagination(request);
  const includeMessagesParam = (request.query as any)?.includeMessages as
    | 'true'
    | 'false'
    | undefined;
  const includeMessages = includeMessagesParam !== 'false';

  if (!user) {
    return ErrorHandler.handleGenericErrorResponse(reply, 'USER_NOT_DEFINED');
  }

  try {
    // Typed as a plain record: a literal projection narrows the lean result
    // to the projected fields and drops `userId` from its type.
    const projection: Record<string, 0> = includeMessages
      ? {}
      : { messages: 0 };
    const [discussions, totalItems] = await Promise.all([
      DiscussionModel.find(filters, projection)
        .sort(withStableOrder(sortOptions))
        .skip(skip)
        .limit(pageSize)
        .lean(),
      DiscussionModel.countDocuments(filters),
    ]);

    // Compute number of messages for each discussion
    const numberOfMessagesById: Record<string, number> = {};
    if (!includeMessages && discussions.length > 0) {
      const ids = discussions.map((d: any) => d._id);
      const counts = await DiscussionModel.aggregate([
        { $match: { _id: { $in: ids } } },
        {
          $project: {
            numberOfMessages: { $size: { $ifNull: ['$messages', []] } },
          },
        },
      ]);
      for (const c of counts as any[]) {
        numberOfMessagesById[String(c._id)] = c.numberOfMessages ?? 0;
      }
    }

    // Permission: allow admin, or the owner for all returned entries
    const allOwnedByUser = discussions.every(
      (d) => String(d.userId) === String(user.id)
    );
    const isAllowed = roles?.includes('admin') || allOwnedByUser;

    if (!isAllowed) {
      return ErrorHandler.handleGenericErrorResponse(
        reply,
        'PERMISSION_DENIED'
      );
    }

    const responseData = formatPaginatedResponse({
      data: discussions.map((d: any) => ({
        ...d,
        id: String(d._id ?? d.id),
        numberOfMessages: includeMessages
          ? Array.isArray(d.messages)
            ? d.messages.length
            : 0
          : (numberOfMessagesById[String(d._id ?? d.id)] ?? 0),
      })),
      page,
      pageSize,
      totalPages: getNumberOfPages(totalItems),
      totalItems,
    });

    return reply.send(responseData as any);
  } catch (error) {
    return ErrorHandler.handleAppErrorResponse(reply, error as AppError);
  }
};

export type GetAIStatsResult = ResponseData<AIStats>;

/**
 * Returns aggregated AI token-usage statistics for the currently selected
 * project. Aggregates over all saved `dashboard` discussions that recorded
 * token usage, broken down by model.
 */
export const getAIStats = async (
  request: FastifyRequest,
  reply: FastifyReply
): Promise<void> => {
  const { project } = request.session || {};

  if (!project) {
    return ErrorHandler.handleGenericErrorResponse(
      reply,
      'PROJECT_NOT_DEFINED'
    );
  }

  try {
    const projectObjectId = project.id;

    const [totalDiscussions, aggregation] = await Promise.all([
      DiscussionModel.countDocuments({
        projectId: projectObjectId,
        type: 'dashboard',
      }),
      DiscussionModel.aggregate([
        {
          $match: {
            projectId: projectObjectId,
            type: 'dashboard',
            'tokenUsage.totalTokens': { $gt: 0 },
          },
        },
        {
          $group: {
            _id: '$aiModel',
            discussionCount: { $sum: 1 },
            totalInputTokens: { $sum: '$tokenUsage.inputTokens' },
            totalOutputTokens: { $sum: '$tokenUsage.outputTokens' },
            totalTokens: { $sum: '$tokenUsage.totalTokens' },
          },
        },
        { $sort: { totalTokens: -1 } },
      ]),
    ]);

    const modelUsage = (aggregation as any[]).map((entry) => ({
      aiModel: entry._id ?? 'unknown',
      discussionCount: entry.discussionCount,
      totalInputTokens: entry.totalInputTokens,
      totalOutputTokens: entry.totalOutputTokens,
      totalTokens: entry.totalTokens,
    }));

    const stats: AIStats = {
      projectId: String(projectObjectId),
      generatedAt: Date.now(),
      totalDiscussions,
      totalInputTokens: modelUsage.reduce(
        (sum, m) => sum + m.totalInputTokens,
        0
      ),
      totalOutputTokens: modelUsage.reduce(
        (sum, m) => sum + m.totalOutputTokens,
        0
      ),
      totalTokens: modelUsage.reduce((sum, m) => sum + m.totalTokens, 0),
      modelUsage,
    };

    const responseData = formatResponse<AIStats>({ data: stats });

    return reply.send(responseData);
  } catch (error) {
    return ErrorHandler.handleAppErrorResponse(reply, error as AppError);
  }
};

/**
 * Returns the AI credit balance of the session organization for the current
 * monthly period, with a per-feature usage breakdown.
 */
export const getAICredits = async (
  request: ContractRequest<AIRoutes['getAICredits']>,
  reply: FastifyReply
): Promise<void> => {
  const { organization, project } = request.session || {};
  const organizationId = organization?.id ?? project?.organizationId;

  if (!organizationId) {
    return ErrorHandler.handleGenericErrorResponse(
      reply,
      'ORGANIZATION_NOT_DEFINED'
    );
  }

  try {
    const balance = await getAICreditBalance(String(organizationId));

    return reply.send(formatResponse<AICreditBalance>({ data: balance }));
  } catch (error) {
    return ErrorHandler.handleAppErrorResponse(reply, error as AppError);
  }
};

/**
 * Returns the day-by-day AI credit usage of the session organization over the
 * last `days` days (default 30).
 */
export const getAICreditUsage = async (
  request: ContractRequest<AIRoutes['getAICreditUsage']>,
  reply: FastifyReply
): Promise<void> => {
  const { organization, project } = request.session || {};
  const organizationId = organization?.id ?? project?.organizationId;

  if (!organizationId) {
    return ErrorHandler.handleGenericErrorResponse(
      reply,
      'ORGANIZATION_NOT_DEFINED'
    );
  }

  try {
    const dailyUsage = await getAICreditDailyUsage(
      String(organizationId),
      parseAICreditUsageDays(request.query.days)
    );

    return reply.send(formatResponse<AICreditDailyUsage>({ data: dailyUsage }));
  } catch (error) {
    return ErrorHandler.handleAppErrorResponse(reply, error as AppError);
  }
};

/**
 * Returns the AI usage of the session project, or of its organization, over
 * the last `days` days: per day, feature, model and access key. The usage per
 * member and the organization scope are for admins only.
 */
export const getAIUsage = async (
  request: ContractRequest<AIRoutes['getAIUsage']>,
  reply: FastifyReply
): Promise<void> => {
  const { scope = 'project', days } = request.query;

  try {
    const session = requireSession(request, 'user', 'organization');
    const { user, organization, project } = session;
    const dayCount = parseAICreditUsageDays(days);
    let report: AIUsageReport;

    if (scope === 'organization') {
      assertPermission(session, 'organization:admin', {
        targetOrganizations: [organization],
      });

      report = await getAIUsageReport({
        organizationId: String(organization.id),
        viewer: { userId: String(user.id), isAdmin: true },
        dayCount,
      });
    } else {
      if (!project) throw new GenericError('PROJECT_NOT_DEFINED');

      assertProjectInOrganization({ project, organization });
      assertPermission(session, 'project:read', {
        targetProjects: [project],
        targetProjectIds: [project.id],
      });

      report = await getAIUsageReport({
        organizationId: String(organization.id),
        projectId: String(project.id),
        viewer: {
          userId: String(user.id),
          isAdmin: Boolean(
            hasPermission(
              session.roles,
              'project:admin'
            )({ ...session, targetProjectIds: [project.id] })
          ),
        },
        dayCount,
      });
    }

    return reply.send(formatResponse<AIUsageReport>({ data: report }));
  } catch (error) {
    return ErrorHandler.handleAppErrorResponse(reply, error as AppError);
  }
};
