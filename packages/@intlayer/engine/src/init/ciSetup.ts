import { posix } from 'node:path';
import { colorizePath, logger, v, x } from '@intlayer/config/logger';
import {
  CI_PROVIDER_LABELS,
  type CIProvider,
  detectGitProvider,
  ensureDirectory,
  exists,
  getCIPipelines,
  isCIProvider,
  type PackageManager,
  readFileFromRoot,
  resolveCIPipelinesContext,
  writeFileToRoot,
} from './utils';

/**
 * Writes the CI files running `intlayer fill` and `intlayer test` on every
 * pull / merge request, for the git provider of the project. An existing file
 * is never changed: the lines to add to it are printed instead.
 *
 * Every command runs with `--ci`, which iterates over the Intlayer project(s)
 * of the repository. Providers only read CI files at the repository root, so
 * in a monorepo they are written to the git root.
 *
 * @param rootDir - The Intlayer project being initialized.
 * @param packageManager - Package manager of the project.
 * @param ciProvider - Target provider. Defaults to the host of the `origin`
 * remote, or GitHub when it is unknown.
 */
export const setupCIPipelines = async (
  rootDir: string,
  packageManager: PackageManager,
  ciProvider?: CIProvider
): Promise<void> => {
  const provider = ciProvider ?? (await detectGitProvider(rootDir)) ?? 'github';

  if (!isCIProvider(provider)) {
    logger(
      `${x} No CI template for ${provider}. Run \`intlayer fill\` and \`intlayer test\` with the \`--ci\` flag in your own pipeline.`,
      { level: 'warn' }
    );
    return;
  }

  const context = await resolveCIPipelinesContext(rootDir, packageManager);
  const pipelineFiles = getCIPipelines(
    provider,
    context.packageManager,
    context.options
  );

  for (const { filePath, content, whenExisting } of pipelineFiles) {
    if (await exists(context.workflowsRootDir, filePath)) {
      const isMissingIntlayer =
        whenExisting &&
        !(await readFileFromRoot(context.workflowsRootDir, filePath)).includes(
          whenExisting.marker
        );

      logger(
        isMissingIntlayer
          ? `${x} ${colorizePath(filePath)} already exists. Add to it:\n\n${whenExisting.snippet}`
          : `${v} ${colorizePath(filePath)} already exists`,
        isMissingIntlayer ? { level: 'warn' } : undefined
      );
      continue;
    }

    try {
      await ensureDirectory(context.workflowsRootDir, posix.dirname(filePath));
      await writeFileToRoot(context.workflowsRootDir, filePath, content);
      logger(
        `${v} Added ${colorizePath(filePath)} (${CI_PROVIDER_LABELS[provider]})`
      );
    } catch {
      logger(
        `${x} Could not create ${colorizePath(filePath)}. You may need to add it manually.`,
        { level: 'warn' }
      );
    }
  }
};
