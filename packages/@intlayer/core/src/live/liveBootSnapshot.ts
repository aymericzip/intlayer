import { applyLiveState, storeLiveDictionary } from './liveStore';
import type { LiveBootSnapshot } from './liveTypes';

/**
 * Set by `intlayer live` for the `--with` process: path of the file holding
 * the live content at its start.
 */
export const LIVE_BOOT_SNAPSHOT_ENVIRONMENT_VARIABLE =
  'INTLAYER_LIVE_BOOT_SNAPSHOT';

type FileSystemModule = {
  readFileSync: (path: string, encoding: 'utf8') => string;
};

type ServerProcess = {
  env?: Record<string, string | undefined>;
  /** Node.js 20.16+ and Bun: a builtin module without a bundled import. */
  getBuiltinModule?: (id: string) => FileSystemModule | undefined;
};

/**
 * Applies the live content `intlayer live` had when it started this server, so
 * the first render serves it. Synchronous, as reads are. Without the file, the
 * first reads serve the build, as the live state loads.
 */
export const readLiveBootSnapshot = (): void => {
  const serverProcess = (globalThis as { process?: ServerProcess }).process;
  const snapshotPath =
    serverProcess?.env?.[LIVE_BOOT_SNAPSHOT_ENVIRONMENT_VARIABLE];

  if (!snapshotPath) return;

  try {
    const content = serverProcess
      .getBuiltinModule?.('node:fs')
      ?.readFileSync(snapshotPath, 'utf8');

    if (!content) return;

    const { tag, state, dictionaries } = JSON.parse(
      content
    ) as LiveBootSnapshot;

    for (const dictionary of dictionaries) {
      if (!dictionary.revision || dictionary.locale === undefined) continue;

      storeLiveDictionary(
        dictionary,
        String(dictionary.locale),
        dictionary.revision
      );
    }

    applyLiveState(state, tag);
  } catch {
    // Missing or unreadable: the connection loads the state
  }
};
