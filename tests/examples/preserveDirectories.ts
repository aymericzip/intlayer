import { cp, mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

/**
 * Copies directories aside and returns the function that puts them back.
 * The Intlayer compiler writes the content it extracts during a build into the
 * locale files of the example, which are tracked by git.
 */
export const preserveDirectories = async (
  rootDirectory: string,
  directories: string[]
): Promise<() => Promise<void>> => {
  const backupDirectory = await mkdtemp(
    join(tmpdir(), 'intlayer-example-backup-')
  );

  for (const directory of directories) {
    await cp(join(rootDirectory, directory), join(backupDirectory, directory), {
      recursive: true,
    });
  }

  return async () => {
    for (const directory of directories) {
      const target = join(rootDirectory, directory);
      // Retried: Windows keeps the files of a process that just ended locked
      await rm(target, { recursive: true, force: true, maxRetries: 5 });
      await cp(join(backupDirectory, directory), target, { recursive: true });
    }
    await rm(backupDirectory, { recursive: true, force: true });
  };
};
