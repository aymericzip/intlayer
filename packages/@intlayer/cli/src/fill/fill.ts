import { basename, join, relative } from 'node:path';
import type { AIOptions } from '@intlayer/ai';
import * as ANSIColors from '@intlayer/config/colors';
import {
  colorize,
  colorizeKey,
  colorizeNumber,
  colorizePath,
  getAppLogger,
  x,
} from '@intlayer/config/logger';
import { getConfiguration } from '@intlayer/config/node';
import { hasDeclarationExtension } from '@intlayer/config/utils';
import {
  loadContentDeclarations,
  prepareIntlayer,
} from '@intlayer/engine/build';
import {
  type ListGitFilesOptions,
  logConfigDetails,
} from '@intlayer/engine/cli';
import { getTranslationFiles } from '@intlayer/engine/contentRules';
import { getGlobalLimiter, getTaskLimiter } from '@intlayer/engine/utils';
import type { Locale } from '@intlayer/types/allLocales';
import { isLocalAgentProvider } from '@intlayer/types/config';
import type { Fill } from '@intlayer/types/dictionary';
import {
  ensureArray,
  type GetTargetDictionaryOptions,
  getTargetUnmergedDictionaries,
} from '../getTargetDictionary';
import { setupAI } from '../utils/setupAI';
import { createFillState } from './fillState';
import {
  listTranslationsTasks,
  type TranslationTask,
} from './listTranslationsTasks';
import { type TextCounts, translateDictionary } from './translateDictionary';
import { writeFill } from './writeFill';

const NB_CONCURRENT_TRANSLATIONS = 7;

/** Lower for the coding agents: each call starts a process. */
const NB_CONCURRENT_AGENT_TRANSLATIONS = 3;

// Arguments for the fill function
export type FillOptions = {
  sourceLocale?: Locale;
  outputLocales?: Locale | Locale[];
  mode?: 'complete' | 'review';
  gitOptions?: ListGitFilesOptions;
  aiOptions?: AIOptions; // Added aiOptions to be passed to translateJSON
  verbose?: boolean;
  nbConcurrentTranslations?: number;
  nbConcurrentTasks?: number; // NEW: number of tasks that may run at once
  build?: boolean;
  skipMetadata?: boolean;
  /**
   * Send the source component of compiler-extracted dictionaries to the AI as
   * translation context. Defaults to `true`.
   */
  componentContext?: boolean;
  /**
   * Use again the translations the project already has for the same text.
   * Defaults to `true`; ignored by the `review` mode.
   */
  memory?: boolean;
  /**
   * Translate again the texts whose source changed, from the journal file.
   * Defaults to `true`.
   */
  journal?: boolean;
} & GetTargetDictionaryOptions;

/** Outcome of a {@link fill} run. */
export type FillResult =
  | {
      /** No AI provider is reachable: nothing was translated. */
      status: 'no-ai-access';
      /** Why the AI provider could not be used, when known. */
      error?: string;
    }
  | {
      /** No dictionary matched the filters: nothing was translated. */
      status: 'no-dictionaries';
    }
  | {
      status: 'completed';
      /** Keys of the dictionaries processed. */
      dictionaryKeys: string[];
      /** Translation tasks (one per dictionary and locale set) run. */
      taskCount: number;
      /** Tasks whose translation was written. */
      writtenCount: number;
      /** Where the written translations come from. */
      textCounts: TextCounts;
    };

/**
 * Fill translations based on the provided options.
 *
 * @returns What was done, so callers without a terminal (editor extension,
 * MCP) can tell a completed run from one that translated nothing.
 */
export const fill = async (options?: FillOptions): Promise<FillResult> => {
  const configuration = getConfiguration(options?.configOptions);
  logConfigDetails(options?.configOptions);

  const appLogger = getAppLogger(configuration);

  if (options?.build === true) {
    await prepareIntlayer(configuration, { forceRun: true });
  } else if (typeof options?.build === 'undefined') {
    await prepareIntlayer(configuration);
  }

  const { defaultLocale, locales } = configuration.internationalization;
  const mode = options?.mode ?? 'complete';
  const baseLocale = options?.sourceLocale ?? defaultLocale;

  const outputLocales = options?.outputLocales
    ? ensureArray(options.outputLocales)
    : locales;

  const aiResult = await setupAI(configuration, options?.aiOptions);

  if (!aiResult?.hasAIAccess) return { status: 'no-ai-access' };

  const { aiClient, aiConfig, isCustomAI } = aiResult;

  if (isCustomAI && aiClient && aiConfig) {
    const { hasAIAccess, error } = await aiClient.checkAISDKAccess(aiConfig);
    if (!hasAIAccess) {
      appLogger(`${x} ${error}`);
      return { status: 'no-ai-access', error };
    }
  }

  const targetUnmergedDictionaries =
    await getTargetUnmergedDictionaries(options);

  // Load the original source content declaration files to recover function-type
  // `fill` values that are lost when dictionaries are JSON-serialised into
  // unmerged_dictionaries.cjs. They take priority over the `fill` of the
  // content rules, but we can only know that by reading the source files.
  const uniqueSourcePaths = [
    ...new Set(
      targetUnmergedDictionaries
        .filter(({ location }) => location !== 'remote')
        .map(({ filePath }) => filePath)
        // Message files hold no metadata
        .filter(
          (filePath): filePath is string =>
            filePath !== undefined &&
            hasDeclarationExtension(filePath, configuration.content?.rules)
        )
    ),
  ];
  const sourceDictionaries = await loadContentDeclarations(
    uniqueSourcePaths.map((sourcePath) =>
      join(configuration.system.baseDir, sourcePath)
    ),
    configuration,
    undefined,
    {
      logError: false,
    }
  );
  // Map relative filePath → original fill value from the source file
  const originalFillByPath = new Map<string, Fill | undefined>();

  for (const dictionary of sourceDictionaries) {
    if (dictionary.filePath) {
      originalFillByPath.set(
        dictionary.filePath,
        dictionary.fill as Fill | undefined
      );
    }
  }

  const affectedDictionaryKeys = new Set<string>();

  targetUnmergedDictionaries.forEach((dict) => {
    affectedDictionaryKeys.add(dict.key);
  });

  const keysToProcess = Array.from(affectedDictionaryKeys);

  appLogger([
    'Affected dictionary keys for processing:',
    keysToProcess.length > 0
      ? keysToProcess.map((key) => colorizeKey(key)).join(', ')
      : colorize('No keys found', ANSIColors.YELLOW),
  ]);

  if (keysToProcess.length === 0) return { status: 'no-dictionaries' };

  const fillState = await createFillState(
    targetUnmergedDictionaries,
    baseLocale,
    configuration,
    {
      // The journal compares the texts of the default locale
      hasJournal: options?.journal !== false && baseLocale === defaultLocale,
      hasMemory: options?.memory !== false && mode === 'complete',
    }
  );

  /**
   * List the translations tasks
   *
   * Create a list of per-locale dictionaries to translate
   *
   * In 'complete' mode, filter only the locales with a missing translation, or
   * one whose source changed
   */
  const translationTasks: TranslationTask[] = listTranslationsTasks(
    targetUnmergedDictionaries.map((dictionary) => dictionary.localId!),
    outputLocales,
    mode,
    baseLocale,
    configuration,
    fillState.stalePathsByDictionary
  );

  // AI calls in flight at once (translateJSON + metadata audit)
  const nbConcurrentTranslations =
    options?.nbConcurrentTranslations ??
    (isLocalAgentProvider(
      options?.aiOptions?.provider ?? configuration.ai?.provider
    )
      ? NB_CONCURRENT_AGENT_TRANSLATIONS
      : NB_CONCURRENT_TRANSLATIONS);
  const globalLimiter = getGlobalLimiter(nbConcurrentTranslations);

  // NEW: number of *tasks* that may run at once (start/prepare/log/write)
  const nbConcurrentTasks = Math.max(
    1,
    Math.min(
      options?.nbConcurrentTasks ?? nbConcurrentTranslations,
      translationTasks.length
    )
  );

  const taskLimiter = getTaskLimiter(nbConcurrentTasks);

  let writtenCount = 0;
  const textCounts: TextCounts = { translated: 0, refreshed: 0, reused: 0 };

  const runners = translationTasks.map((task) =>
    taskLimiter(async () => {
      const relativePath = relative(
        configuration?.system?.baseDir ?? process.cwd(),
        task?.dictionaryFilePath ?? ''
      );

      // log AFTER acquiring a task slot
      appLogger(
        `${task.dictionaryPreset} Processing ${colorizePath(basename(relativePath))}`,
        { level: 'info' }
      );

      const sourceDictionary = targetUnmergedDictionaries.find(
        ({ localId }) => localId === task.dictionaryLocalId
      )!;

      // Resolved before the AI is called, so a source that cannot be
      // translated costs nothing
      const translationFiles = await getTranslationFiles(
        {
          ...sourceDictionary,
          fill:
            originalFillByPath.get(sourceDictionary.filePath ?? '') ??
            sourceDictionary.fill,
        },
        task.targetLocales.filter((locale) => locale !== task.sourceLocale),
        configuration
      ).catch((error: Error) => {
        appLogger(`${task.dictionaryPreset} ${x} ${error.message}`, {
          level: 'error',
        });

        return [];
      });
      const targetLocales = translationFiles.flatMap(
        ({ locales: fileLocales }) => fileLocales
      );

      if (targetLocales.length === 0) return;

      const translationTaskResult = await translateDictionary(
        { ...task, targetLocales },
        configuration,
        {
          mode,
          aiOptions: options?.aiOptions,
          fillMetadata: !options?.skipMetadata,
          includeComponentContext: options?.componentContext ?? true,
          onHandle: globalLimiter,
          aiClient,
          aiConfig,
          // The memory holds the translations of the base locale
          memory:
            task.sourceLocale === baseLocale ? fillState.memory : undefined,
        }
      );

      if (!translationTaskResult?.dictionaryOutput) return;

      const isWritten = await writeFill(
        translationTaskResult.dictionaryOutput,
        translationFiles,
        outputLocales,
        configuration
      );

      if (!isWritten) return;

      writtenCount++;
      fillState.markFilled(
        task.dictionaryLocalId,
        translationTaskResult.dictionaryOutput,
        targetLocales
      );

      const taskCounts = translationTaskResult.textCounts;

      textCounts.translated += taskCounts?.translated ?? 0;
      textCounts.refreshed += taskCounts?.refreshed ?? 0;
      textCounts.reused += taskCounts?.reused ?? 0;
    })
  );

  await Promise.all(runners);
  await globalLimiter.onIdle();
  await fillState.writeJournal();

  if (writtenCount > 0) {
    appLogger(
      [
        `${colorizeNumber(textCounts.translated)} text(s) translated by the AI`,
        `${colorizeNumber(textCounts.refreshed)} translated again (source changed)`,
        `${colorizeNumber(textCounts.reused)} reused from the project`,
      ].join(', ')
    );
  }

  return {
    status: 'completed',
    dictionaryKeys: keysToProcess,
    taskCount: translationTasks.length,
    writtenCount,
    textCounts,
  };
};
