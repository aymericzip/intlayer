import {
  CLI_LOCALE_NAMES,
  TARGET_LOCALES,
  type TargetLocale,
} from './bookingSample';
import type { TranslationRun } from './translationRun';

/** What the terminal and the files show at one moment of a run. */
export type RunFrame = {
  /** Output lines already printed. */
  shownCount: number;
  /** Keys of the file lines already written. */
  writtenKeys: readonly string[];
  /** Language being written. */
  activeLocale?: TargetLocale;
};

/**
 * Language an output line is about, if any.
 *
 * @param line - Line printed by the CLI.
 */
export const getOutputLocale = (line: string): TargetLocale | undefined =>
  TARGET_LOCALES.find(
    (locale) =>
      line.includes(CLI_LOCALE_NAMES[locale]) || line.includes(`/${locale}/`)
  );

/**
 * Frames of a run: the texts of a language are written right after the last
 * output line about it.
 *
 * @param run - Output and files of the run.
 */
export const getRunTimeline = ({
  output,
  file,
}: Pick<TranslationRun, 'output' | 'file'>): RunFrame[] => {
  const outputLocales = output.map(getOutputLocale);
  let writtenKeys: readonly string[] = [];

  return output.flatMap((_, index) => {
    const activeLocale = outputLocales[index];
    const shownCount = index + 1;
    const printed: RunFrame = { shownCount, writtenKeys, activeLocale };

    if (!activeLocale || outputLocales.lastIndexOf(activeLocale) !== index) {
      return [printed];
    }

    const written = file
      .filter(({ locale }) => locale === activeLocale)
      .map(({ key }): RunFrame => {
        writtenKeys = [...writtenKeys, key];
        return { shownCount, writtenKeys, activeLocale };
      });

    return [printed, ...written];
  });
};
