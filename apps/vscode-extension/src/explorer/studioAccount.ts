import { clearCliSessionToken, readCliSessionToken } from '@intlayer/cli';
import { env, Uri, window } from 'vscode';
import { loginCommand } from '../commands/terminalCommands';
import { getCachedConfig } from '../utils/intlayerCache';
import { prefix } from '../utils/logFunctions';
import {
  resolveStudioAccount,
  type StudioAccount,
} from './resolveStudioAccount';

/** Connection of a project; none without a project. */
export const getStudioAccount = async (
  projectDir: string | undefined
): Promise<StudioAccount> => {
  if (!projectDir) return { kind: 'disconnected' };

  try {
    const configuration = await getCachedConfig(projectDir);

    return resolveStudioAccount(
      await readCliSessionToken(configuration),
      configuration.auth
    );
  } catch {
    // Unloadable configuration
    return { kind: 'disconnected' };
  }
};

/** Logs in to Studio, or manages the current connection. */
export const manageStudioAccount = async (
  projectDir: string | undefined
): Promise<void> => {
  const account = await getStudioAccount(projectDir);

  if (!projectDir || account.kind === 'disconnected') {
    await loginCommand(projectDir ? { projectDir } : undefined);
    return;
  }

  const configuration = await getCachedConfig(projectDir);
  const studioUrl = configuration.studio?.url;
  const selected = await window.showQuickPick(
    [
      ...(studioUrl
        ? [
            {
              label: '$(link-external) Open Studio',
              run: async () => {
                await env.openExternal(Uri.parse(studioUrl));
              },
            },
          ]
        : []),
      {
        label: '$(account) Log In Again',
        run: () => loginCommand({ projectDir }),
      },
      // An access key belongs to the configuration, which is not edited here
      ...(account.kind === 'session'
        ? [
            {
              label: '$(sign-out) Log Out',
              run: async () => {
                await clearCliSessionToken(configuration);
                void window.showInformationMessage(
                  `${prefix}Logged out of Intlayer Studio.`
                );
              },
            },
          ]
        : []),
    ],
    { placeHolder: 'Intlayer Studio account' }
  );

  await selected?.run();
};
