import { basename } from 'node:path';
import type { AIConfig, AIOptions } from '@intlayer/ai';
import * as ANSIColors from '@intlayer/config/colors';
import {
  colon,
  colorize,
  colorizeNumber,
  colorizePath,
  getAppLogger,
} from '@intlayer/config/logger';
import { retryManager } from '@intlayer/config/utils';
import {
  getFilterMissingTranslationsDictionary,
  getMultilingualDictionary,
  getPerLocaleDictionary,
  insertContentInDictionary,
} from '@intlayer/core/plugins';
import { getUnmergedDictionaries } from '@intlayer/dictionaries-entry/unmerged';
import {
  chunkJSON,
  excludeObjectFormat,
  formatLocale,
  type JsonChunk,
  mergeChunks,
  reconstructFromSingleChunk,
  verifyIdenticObjectFormat,
} from '@intlayer/engine/utils';
import type { Locale } from '@intlayer/types/allLocales';
import type { IntlayerConfig } from '@intlayer/types/config';
import type { Dictionary } from '@intlayer/types/dictionary';
import { getAuthenticatedAPI } from '../utils/checkAccess';
import type { AIClient } from '../utils/setupAI';
import { deepMergeContent } from './deepMergeContent';
import {
  extractTranslatableContent,
  reinsertTranslatedContent,
} from './extractTranslatableContent';
import { applyChanges, existingChanges } from './fillJournal';
import { getCompilerOutputFill } from './getCompilerOutputFill';
import { getComponentContext } from './getComponentContext';
import type { TranslationTask } from './listTranslationsTasks';
import { replaceSecrets } from './secrets';

type TranslateDictionaryResult = TranslationTask & {
  dictionaryOutput: Dictionary | null;
};

type TranslateDictionaryOptions = {
  mode: 'complete' | 'review';
  aiOptions?: AIOptions;
  fillMetadata?: boolean;
  /** Send the source component of compiler-extracted dictionaries as context. */
  includeComponentContext?: boolean;
  onHandle?: ReturnType<
    typeof import('@intlayer/engine/utils').getGlobalLimiter
  >;
  onSuccess?: () => void;
  onError?: (error: unknown) => void;
  getAbortError?: () => Error | null;
  aiClient?: AIClient;
  aiConfig?: AIConfig;
};

const createChunkPreset = (chunkIndex: number, totalChunks: number) => {
  if (totalChunks <= 1) return '';
  return colon(
    [
      colorize('[', ANSIColors.GREY_DARK),
      colorizeNumber(chunkIndex + 1),
      colorize(`/${totalChunks}`, ANSIColors.GREY_DARK),
      colorize(']', ANSIColors.GREY_DARK),
    ].join(''),
    { colSize: 5 }
  );
};

const hasMissingMetadata = (dictionary: Dictionary) =>
  !dictionary.description || !dictionary.title || !dictionary.tags;

const serializeError = (error: unknown): string => {
  if (error instanceof Error) {
    return error.cause
      ? `${error.message} (cause: ${String(error.cause)})`
      : error.message;
  }
  if (typeof error === 'string') return error;
  try {
    return JSON.stringify(error);
  } catch {
    return String(error);
  }
};

const CHUNK_SIZE = 4000;
const GROUP_MAX_RETRY = 2;
const MAX_RETRY = 3;
const RETRY_DELAY = 1000 * 10; // 10 seconds

const MAX_FOLLOWING_ERRORS = 10; // 10 errors in a row, hard exit the process
let followingErrors = 0;

export const translateDictionary = async (
  task: TranslationTask,
  configuration: IntlayerConfig,
  options?: TranslateDictionaryOptions
): Promise<TranslateDictionaryResult> => {
  const appLogger = getAppLogger(configuration);
  const intlayerAPI = await getAuthenticatedAPI(configuration);

  const {
    mode,
    aiOptions,
    fillMetadata,
    includeComponentContext,
    aiClient,
    aiConfig,
  } = {
    mode: 'complete',
    fillMetadata: true,
    includeComponentContext: true,
    ...options,
  } as const;

  const notifySuccess = () => {
    followingErrors = 0;
    options?.onSuccess?.();
  };

  const result = await retryManager(
    async () => {
      const unmergedDictionariesRecord = getUnmergedDictionaries(configuration);

      const baseUnmergedDictionary: Dictionary | undefined =
        unmergedDictionariesRecord[task.dictionaryKey]?.find(
          (dict) => dict.localId === task.dictionaryLocalId
        );

      if (!baseUnmergedDictionary) {
        appLogger(
          `${task.dictionaryPreset}Dictionary not found in unmergedDictionariesRecord. Skipping.`,
          {
            level: 'warn',
          }
        );
        return { ...task, dictionaryOutput: null };
      }

      let metadata:
        | Pick<Dictionary, 'description' | 'title' | 'tags'>
        | undefined;

      if (
        fillMetadata &&
        (hasMissingMetadata(baseUnmergedDictionary) || mode === 'review')
      ) {
        const defaultLocaleDictionary = getPerLocaleDictionary(
          baseUnmergedDictionary,
          configuration.internationalization.defaultLocale
        );

        appLogger(
          `${task.dictionaryPreset} Filling missing metadata for ${colorizePath(basename(baseUnmergedDictionary.filePath!))}`,
          {
            level: 'info',
          }
        );

        const runAudit = async () => {
          if (aiClient && aiConfig) {
            const result = await aiClient.auditDictionaryMetadata({
              fileContent: JSON.stringify(defaultLocaleDictionary),
              aiConfig,
            });

            return {
              data: result,
            };
          }

          return await intlayerAPI.ai.auditContentDeclarationMetadata({
            fileContent: JSON.stringify(defaultLocaleDictionary),
            aiOptions,
          });
        };

        const metadataResult = options?.onHandle
          ? await options.onHandle(runAudit)
          : await runAudit();

        metadata = metadataResult.data?.fileContent;
      }

      // Secrets in the content are masked by extractTranslatableContent and
      // restored after translation: warn once so they get moved out
      const { secretCount: contentSecretCount } = replaceSecrets(
        JSON.stringify(baseUnmergedDictionary.content),
        (secret) => secret
      );

      if (contentSecretCount > 0) {
        appLogger(
          `${task.dictionaryPreset} ${colorizeNumber(contentSecretCount)} secret(s) found in the content were kept out of the translation request. Dictionary content ships to the client bundle: move them out.`,
          { level: 'warn' }
        );
      }

      // Read once per dictionary, shared by every locale and chunk
      const componentContext = includeComponentContext
        ? await getComponentContext(baseUnmergedDictionary, configuration)
        : undefined;

      if (componentContext) {
        appLogger(
          `${task.dictionaryPreset} Using component ${colorizePath(componentContext.filePath)} as translation context`,
          {
            level: 'info',
            isVerbose: true,
          }
        );
      }

      const translatedContentResults = await Promise.all(
        task.targetLocales.map(async (targetLocale) => {
          /**
           * In complete mode, for large dictionaries, we want to filter all content that is already translated
           *
           * targetLocale: fr
           *
           * { test1: t({ ar: 'Hello', en: 'Hello', fr: 'Bonjour' } }) -> {}
           * { test2: t({ ar: 'Hello', en: 'Hello' }) } -> { test2: t({ ar: 'Hello', en: 'Hello' }) }
           *
           */
          // Reset to base dictionary for each locale to ensure we filter from the original
          let dictionaryToProcess = structuredClone(baseUnmergedDictionary);

          let targetLocaleDictionary: Dictionary;

          if (typeof baseUnmergedDictionary.locale === 'string') {
            // For per-locale files, the content is already in simple JSON format (not translation nodes)
            // The base dictionary is already the source locale content

            // Look up the target locale dictionary by its locale property.
            // This handles both directory-based paths (/en/file.json → /es/file.json)
            // AND filename-based paths (messages_ICU/en.json → messages_ICU/es.json).
            // Plugins like syncJSON set `dict.locale` correctly, so matching by locale
            // is the only reliable strategy — path string-replacement fails when the
            // locale appears in the filename rather than a directory segment.
            const targetUnmergedDictionary = unmergedDictionariesRecord[
              task.dictionaryKey
            ]?.find(
              (dict) =>
                dict.locale === targetLocale &&
                dict.filePath !== baseUnmergedDictionary.filePath
            );

            // Derive the target file path for the fallback (when the file doesn't exist yet).
            // Try directory-style first (/en/ → /es/), then filename-style (en.json → es.json).
            const sourceFilePath = baseUnmergedDictionary.filePath ?? '';
            const derivedTargetFilePath = sourceFilePath.includes(
              `/${task.sourceLocale}/`
            )
              ? sourceFilePath.replace(
                  new RegExp(`/${task.sourceLocale}/`, 'g'),
                  `/${targetLocale}/`
                )
              : sourceFilePath.replace(
                  new RegExp(`(^|/)${task.sourceLocale}(\\.[^/]+)$`),
                  `$1${targetLocale}$2`
                );

            targetLocaleDictionary = targetUnmergedDictionary ?? {
              key: baseUnmergedDictionary.key,
              content: {},
              filePath: derivedTargetFilePath || undefined,
              locale: targetLocale,
            };
          } else {
            // For multilingual dictionaries
            if (mode === 'complete') {
              // Remove all nodes that don't have any content to translate
              dictionaryToProcess = getFilterMissingTranslationsDictionary(
                dictionaryToProcess,
                targetLocale
              );
            }

            dictionaryToProcess = getPerLocaleDictionary(
              dictionaryToProcess,
              task.sourceLocale
            );

            targetLocaleDictionary = getPerLocaleDictionary(
              baseUnmergedDictionary,
              targetLocale
            );
          }

          // Filter to only untranslated fields, preserving explicit null values as
          // default-locale fallback markers. Applied after both paths converge so
          // the same logic covers per-locale and multilingual dictionaries.
          if (mode === 'complete') {
            dictionaryToProcess = {
              ...dictionaryToProcess,
              content:
                excludeObjectFormat(
                  dictionaryToProcess.content,
                  targetLocaleDictionary.content
                ) ?? {},
            };
          }

          const localePreset = colon(
            [
              colorize('[', ANSIColors.GREY_DARK),
              formatLocale(targetLocale),
              colorize(']', ANSIColors.GREY_DARK),
            ].join(''),
            { colSize: 18 }
          );

          appLogger(
            `${task.dictionaryPreset}${localePreset} Preparing ${colorizePath(basename(targetLocaleDictionary.filePath!))}`,
            {
              level: 'info',
            }
          );

          const changes = existingChanges(
            task.changes?.[targetLocale] ?? [],
            targetLocaleDictionary.content
          );
          const content = changes.length
            ? {
                missing: dictionaryToProcess.content,
                changes: changes.map((change) => change.value),
              }
            : dictionaryToProcess.content;
          const chunkedJsonContent: JsonChunk[] = chunkJSON(
            content as unknown as Record<string, any>,
            CHUNK_SIZE
          );

          const nbOfChunks = chunkedJsonContent.length;

          if (nbOfChunks > 1) {
            appLogger(
              `${task.dictionaryPreset}${localePreset} Split into ${colorizeNumber(nbOfChunks)} chunks for translation`,
              {
                level: 'info',
              }
            );
          }

          const chunkResult: JsonChunk[] = [];

          // Process chunks in parallel (globally throttled) to allow concurrent translation
          const chunkPromises = chunkedJsonContent.map(async (chunk) => {
            const chunkPreset = createChunkPreset(chunk.index, chunk.total);

            if (nbOfChunks > 1) {
              appLogger(
                `${task.dictionaryPreset}${localePreset}${chunkPreset} Translating chunk`,
                {
                  level: 'info',
                }
              );
            }

            const reconstructedChunk = reconstructFromSingleChunk(chunk);
            const {
              extractedContent: chunkExtractedContent,
              translatableDictionary: chunkTranslatableDictionary,
            } = extractTranslatableContent(reconstructedChunk);

            const executeTranslation = async () => {
              return await retryManager(
                async () => {
                  let translationResult: any;

                  if (aiClient && aiConfig) {
                    translationResult = await aiClient.translateJSON({
                      entryFileContent:
                        chunkTranslatableDictionary as unknown as JSON,
                      presetOutputContent: chunkTranslatableDictionary,
                      dictionaryDescription:
                        dictionaryToProcess.description ??
                        metadata?.description ??
                        '',
                      entryLocale: task.sourceLocale,
                      outputLocale: targetLocale,
                      mode,
                      aiConfig,
                      componentContext,
                    });
                  } else {
                    translationResult = await intlayerAPI.ai
                      .translateJSON({
                        entryFileContent: chunkTranslatableDictionary,
                        presetOutputContent: chunkTranslatableDictionary,
                        dictionaryDescription:
                          dictionaryToProcess.description ??
                          metadata?.description ??
                          '',
                        entryLocale: task.sourceLocale,
                        outputLocale: targetLocale,
                        mode,
                        aiOptions,
                        componentContext,
                      })
                      .then((result) => result.data);
                  }

                  if (!translationResult?.fileContent) {
                    throw new Error('No content result');
                  }

                  const { isIdentic, error } = verifyIdenticObjectFormat(
                    translationResult.fileContent,
                    chunkTranslatableDictionary
                  );

                  if (!isIdentic) {
                    throw new Error(
                      `Translation result does not match expected format: ${error}`
                    );
                  }

                  notifySuccess();
                  return reinsertTranslatedContent(
                    reconstructedChunk,
                    chunkExtractedContent,
                    translationResult.fileContent as Record<number, string>
                  );
                },
                {
                  maxRetry: MAX_RETRY,
                  delay: RETRY_DELAY,
                  onError: ({ error, attempt, maxRetry }) => {
                    const chunkPreset = createChunkPreset(
                      chunk.index,
                      chunk.total
                    );
                    appLogger(
                      `${task.dictionaryPreset}${localePreset}${chunkPreset} ${colorize('Error filling:', ANSIColors.RED)} ${colorize(serializeError(error), ANSIColors.GREY_DARK)} - Attempt ${colorizeNumber(attempt + 1)} of ${colorizeNumber(maxRetry)}`,
                      {
                        level: 'error',
                      }
                    );

                    followingErrors += 1;

                    if (followingErrors >= MAX_FOLLOWING_ERRORS) {
                      appLogger(`There is something wrong.`, {
                        level: 'error',
                      });
                      process.exit(1); // 1 for error
                    }
                  },
                }
              )();
            };

            const wrapped = options?.onHandle
              ? options.onHandle(executeTranslation) // queued in global limiter
              : executeTranslation(); // no global limiter

            return wrapped.then((result) => ({ chunk, result }));
          });

          // Wait for all chunks for this locale in parallel (still capped by global limiter)
          const chunkResults = await Promise.all(chunkPromises);

          // Maintain order
          chunkResults
            .sort((chunkA, chunkB) => chunkA.chunk.index - chunkB.chunk.index)
            .forEach(({ result }) => {
              chunkResult.push(result);
            });

          // Merge translated chunk contents back into a single content object
          const reinsertedContent = mergeChunks(chunkResult);

          const updates = changes.length
            ? (reinsertedContent as unknown as {
                missing: Dictionary['content'];
                changes: string[];
              })
            : undefined;

          // Merge newly translated content (including explicit null fallbacks) back
          // into the existing target locale content. Applies to both per-locale and
          // multilingual paths so the target always retains previously translated
          // fields and receives null markers where the source has no translation.
          const finalContent = deepMergeContent(
            targetLocaleDictionary.content ?? {},
            updates ? updates.missing : reinsertedContent
          );

          return [
            targetLocale,
            updates
              ? applyChanges(finalContent, changes, updates.changes)
              : finalContent,
          ] as const;
        })
      );

      const translatedContent: Partial<Record<Locale, Dictionary['content']>> =
        Object.fromEntries(translatedContentResults);

      const baseDictionary = baseUnmergedDictionary.locale
        ? {
            ...baseUnmergedDictionary,
            key: baseUnmergedDictionary.key!,
            content: {},
          }
        : baseUnmergedDictionary;

      let dictionaryOutput: Dictionary = {
        ...getMultilingualDictionary(baseDictionary),
        locale: undefined, // Ensure the dictionary is multilingual
        ...metadata,
      };

      for (const targetLocale of task.targetLocales) {
        if (translatedContent[targetLocale]) {
          dictionaryOutput = insertContentInDictionary(
            dictionaryOutput,
            translatedContent[targetLocale],
            targetLocale
          );
        }
      }

      appLogger(
        `${task.dictionaryPreset} ${colorize('Translation completed successfully', ANSIColors.GREEN)} for ${colorizePath(basename(dictionaryOutput.filePath!))}`,
        {
          level: 'info',
        }
      );

      // The dict-level `fill` value may have been lost during JSON serialisation
      // (functions can't be serialised to JSON). Fall back to the config-level
      // fill so that an explicit fill in intlayer.config.ts is honoured.
      const effectiveFillForCheck =
        baseUnmergedDictionary.fill ?? configuration.dictionary?.fill;

      // Compiler-emitted per-locale files are filled through `compiler.output`
      // (see fill.ts), not into a `.filled.` sibling.
      if (
        baseUnmergedDictionary.locale &&
        (effectiveFillForCheck === true ||
          effectiveFillForCheck === undefined) &&
        baseUnmergedDictionary.location === 'local' &&
        !(await getCompilerOutputFill(baseUnmergedDictionary, configuration))
      ) {
        const dictionaryFilePath = baseUnmergedDictionary
          .filePath!.split('.')
          .slice(0, -1);

        const contentIndex = dictionaryFilePath[dictionaryFilePath.length - 1];

        return JSON.parse(
          JSON.stringify({
            ...task,
            dictionaryOutput: {
              ...dictionaryOutput,
              fill: undefined,
              filled: true,
            },
          }).replaceAll(
            new RegExp(`\\.${contentIndex}\\.[a-zA-Z0-9]+`, 'g'),
            `.filled.${contentIndex}.json`
          )
        );
      }

      return {
        ...task,
        dictionaryOutput,
      };
    },
    {
      maxRetry: GROUP_MAX_RETRY,
      delay: RETRY_DELAY,
      onError: ({ error, attempt, maxRetry }) =>
        appLogger(
          `${task.dictionaryPreset} ${colorize('Error:', ANSIColors.RED)} ${colorize(serializeError(error), ANSIColors.GREY_DARK)} - Attempt ${colorizeNumber(attempt + 1)} of ${colorizeNumber(maxRetry)}`,
          {
            level: 'error',
          }
        ),
      onMaxTryReached: ({ error }) =>
        appLogger(
          `${task.dictionaryPreset} ${colorize('Maximum number of retries reached:', ANSIColors.RED)} ${colorize(serializeError(error), ANSIColors.GREY_DARK)}`,
          {
            level: 'error',
          }
        ),
    }
  )();

  return result as TranslateDictionaryResult;
};
