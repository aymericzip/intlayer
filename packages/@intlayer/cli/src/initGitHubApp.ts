import { loadPrompts } from './loadPrompts';
import { detectGitRepository } from './utils/detectGitRepository';
import { isInteractiveTerminal } from './utils/isInteractiveTerminal';
import { openBrowser } from './utils/openBrowser';
import {
  getSkipOption,
  getSkippedMessage,
  isSkipAnswer,
  type SkipValue,
} from './utils/skipStep';

/** Page asking on which repositories to install the Intlayer GitHub App. */
export const GITHUB_APP_INSTALL_URL =
  'https://github.com/apps/intlayer-i18n/installations/new';

const COMMAND = 'intlayer init github-app';

/**
 * Opens the installation page of the Intlayer GitHub App. The user picks the
 * repositories on GitHub, so nothing is awaited. Without a terminal (AI
 * agents, CI) the link is only printed.
 *
 * @param root - Root of the project, whose `origin` remote must be on GitHub.
 */
export const initGitHubApp = async (root: string): Promise<void> => {
  const p = await loadPrompts();
  const repository = detectGitRepository(root);

  if (repository && repository.provider !== 'github') {
    p.log.warn(
      `GitHub App skipped: ${repository.url} is not on GitHub. Run \`intlayer init ci\` to add the pipelines instead.`
    );
    return;
  }

  if (!isInteractiveTerminal()) {
    p.log.info(`Install the Intlayer GitHub App:\n  ${GITHUB_APP_INSTALL_URL}`);
    return;
  }

  const answer = await p.select<'open' | SkipValue>({
    message: 'GitHub App: open your browser?',
    options: [
      { value: 'open', label: 'Install the Intlayer GitHub App' },
      getSkipOption(COMMAND),
    ],
  });

  if (isSkipAnswer(answer)) {
    p.log.info(getSkippedMessage('GitHub App', COMMAND));
    return;
  }

  p.log.info(
    `Opening ${GITHUB_APP_INSTALL_URL}\nSelect ${repository ? `${repository.owner}/${repository.repository}` : 'your repository'}. The pull request opens once your intlayer.config is on the default branch.`
  );
  openBrowser(GITHUB_APP_INSTALL_URL);
};
