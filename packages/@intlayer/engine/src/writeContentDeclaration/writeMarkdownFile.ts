import type { IntlayerConfig } from '@intlayer/types/config';
import type { Dictionary } from '@intlayer/types/dictionary';
import { runFormatCommand } from '../detectFormatCommand';
import { writeFileIfChanged } from '../writeFileIfChanged';
import { renderMarkdownContentDeclaration } from './renderContentDeclaration';

export const writeMarkdownFile = async (
  absoluteFilePath: string,
  dictionary: Dictionary,
  configuration: IntlayerConfig,
  skipFormat = false
): Promise<void> => {
  await writeFileIfChanged(
    absoluteFilePath,
    renderMarkdownContentDeclaration(dictionary),
    { tempDir: configuration.system?.tempDir }
  );

  if (!skipFormat) runFormatCommand(absoluteFilePath, configuration);
};
