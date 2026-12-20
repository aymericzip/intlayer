import { spawnSync } from 'node:child_process';
import {
  copyFileSync,
  existsSync,
  lstatSync,
  mkdirSync,
  readdirSync,
  readlinkSync,
  realpathSync,
  rmSync,
  symlinkSync,
} from 'node:fs';
import { basename, delimiter, dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { colorizePath, logger, v, x } from '@intlayer/config/logger';

const PROGRAM_NAME = 'intlayer';
const MAN_SECTION = 1;

const isESModule = typeof import.meta.url === 'string';

const moduleDirectory = isESModule
  ? dirname(fileURLToPath(import.meta.url))
  : __dirname;

/** Generated pages: `dist/man`, next to `dist/cjs` and `dist/esm`. */
const DEFAULT_MAN_DIRECTORY = join(moduleDirectory, '..', 'man');

const getManPageFileName = (command?: string): string =>
  `${command ? `${PROGRAM_NAME}-${command}` : PROGRAM_NAME}.${MAN_SECTION}`;

/** Resolves symlinks so `/var` and `/private/var` compare equal. */
const toRealPath = (path: string): string =>
  existsSync(path) ? realpathSync(path) : resolve(path);

export type OpenManPageOptions = {
  /** Top-level command or alias, such as `fill`. Omit for `intlayer(1)` */
  command?: string;
  /** Folder of the generated pages */
  manDirectory?: string;
};

/**
 * Opens the man page of the CLI, or of a command (`intlayer man fill`),
 * without requiring the pages to be installed.
 */
export const openManPage = ({
  command,
  manDirectory = DEFAULT_MAN_DIRECTORY,
}: OpenManPageOptions = {}): void => {
  const pagePath = join(manDirectory, getManPageFileName(command));

  if (!existsSync(pagePath)) {
    logger(
      `${x} No manual page for "${command}". Run ${colorizePath('intlayer --help')} to list the commands.`,
      { level: 'error' }
    );
    process.exitCode = 1;
    return;
  }

  // `man` reads a path containing a `/` as a file, not as a page name
  const result = spawnSync('man', [pagePath], { stdio: 'inherit' });

  if (result.error) {
    logger(
      `${x} The "man" command is not available. Run ${colorizePath([PROGRAM_NAME, command, '--help'].filter(Boolean).join(' '))} instead.`,
      { level: 'error' }
    );
    process.exitCode = 1;
  }
};

/**
 * `share/man` next to the PATH folder holding the global `intlayer` binary
 * (`~/.bun/bin`, `<npm prefix>/bin`): `man` searches it because that folder is
 * in PATH. Project `node_modules/.bin` folders are skipped. Undefined when
 * intlayer is not installed globally.
 */
export const getDefaultManInstallDirectory = (
  pathVariable: string | undefined = process.env.PATH
): string | undefined => {
  const binaryDirectory = findGlobalBinaryDirectory(pathVariable);

  return binaryDirectory
    ? join(binaryDirectory, '..', 'share', 'man')
    : undefined;
};

/** First PATH folder holding an `intlayer` binary, skipping `node_modules/.bin`. */
const findGlobalBinaryDirectory = (
  pathVariable: string | undefined
): string | undefined =>
  pathVariable
    ?.split(delimiter)
    .find(
      (directory) =>
        directory &&
        basename(directory) !== '.bin' &&
        existsSync(join(directory, PROGRAM_NAME))
    );

/** Folders searched by `man`, or `undefined` when `manpath` is unavailable. */
const getManPath = (): string[] | undefined => {
  const result = spawnSync('manpath', [], { encoding: 'utf8' });

  if (result.error || result.status !== 0) return undefined;

  return result.stdout.trim().split(delimiter).filter(Boolean).map(toRealPath);
};

/** Links `targetPath` to `sourcePath`, replacing a previous install. */
const linkManPage = (sourcePath: string, targetPath: string): void => {
  rmSync(targetPath, { force: true });

  try {
    symlinkSync(sourcePath, targetPath);
  } catch {
    // Some file systems refuse symlinks: copy instead
    copyFileSync(sourcePath, targetPath);
  }
};

/** Links every page of `manDirectory` into `sectionDirectory`. */
const linkManPages = (
  manDirectory: string,
  sectionDirectory: string
): string[] => {
  const pageNames = readdirSync(manDirectory).filter((fileName) =>
    fileName.endsWith(`.${MAN_SECTION}`)
  );

  mkdirSync(sectionDirectory, { recursive: true });

  for (const pageName of pageNames) {
    linkManPage(join(manDirectory, pageName), join(sectionDirectory, pageName));
  }

  return pageNames;
};

export type InstallManPagesOptions = {
  /** Man folder receiving the pages in its `man1` subfolder */
  directory?: string;
  /** Folder of the generated pages */
  manDirectory?: string;
};

/**
 * Links the man pages into `<directory>/man1` so `man intlayer` and
 * `man intlayer-fill` work. Package managers stopped doing it (npm 12, Bun,
 * pnpm). Links follow package upgrades. Returns the linked page names.
 */
export const installManPages = ({
  directory = getDefaultManInstallDirectory(),
  manDirectory = DEFAULT_MAN_DIRECTORY,
}: InstallManPagesOptions = {}): string[] => {
  if (!directory) {
    logger(
      `${x} intlayer is not installed globally. Pass the man folder to use: ${colorizePath('intlayer man --install ~/.local/share/man')}`,
      { level: 'error' }
    );
    process.exitCode = 1;
    return [];
  }

  const sectionDirectory = join(directory, `man${MAN_SECTION}`);
  let pageNames: string[];

  try {
    pageNames = linkManPages(manDirectory, sectionDirectory);
  } catch (error) {
    // Root-owned prefixes (`/usr/local`) refuse writes without sudo
    const code = (error as NodeJS.ErrnoException).code ?? String(error);
    logger(
      `${x} Cannot write the man pages in ${colorizePath(sectionDirectory)} (${code}). Pass a folder you own: ${colorizePath('intlayer man --install ~/.local/share/man')}`,
      { level: 'error' }
    );
    process.exitCode = 1;
    return [];
  }

  logger(
    `${v} Installed ${pageNames.length} man pages in ${colorizePath(sectionDirectory)}`
  );

  const manPath = getManPath();

  if (manPath && !manPath.includes(toRealPath(directory))) {
    logger(
      `${x} ${colorizePath(directory)} is not searched by man. Add it to your shell profile: ${colorizePath(`export MANPATH="${directory}:$MANPATH"`)}`,
      { level: 'warn' }
    );
  } else {
    logger(
      `Run ${colorizePath('man intlayer')} or ${colorizePath('man intlayer-fill')}`
    );
  }

  return pageNames;
};

/** Whether `linkPath` already serves `pagePath`: our link, or a copy. */
const isPageInstalled = (linkPath: string, pagePath: string): boolean => {
  // `existsSync` follows links: a dangling link from a removed version is false
  if (!existsSync(linkPath)) return false;

  return (
    !lstatSync(linkPath).isSymbolicLink() || readlinkSync(linkPath) === pagePath
  );
};

export type LinkGlobalManPagesOptions = {
  /** Script being run, `process.argv[1]` */
  binaryPath?: string;
  /** PATH variable searched for the global `intlayer` binary */
  pathVariable?: string;
  /** Folder of the generated pages */
  manDirectory?: string;
};

/**
 * Links the man pages next to the global `intlayer` binary when the CLI runs
 * from it and the pages are missing or belong to another version, so
 * `man intlayer` works with no setup on npm 12 and Bun: they ignore the
 * package.json `man` field and block install scripts. Silent and never throws,
 * so it cannot break the command being run. Returns whether it linked.
 */
export const linkGlobalManPages = ({
  binaryPath = process.argv[1],
  pathVariable = process.env.PATH,
  manDirectory = DEFAULT_MAN_DIRECTORY,
}: LinkGlobalManPagesOptions = {}): boolean => {
  if (process.platform === 'win32' || !binaryPath) return false;

  try {
    const binaryDirectory = findGlobalBinaryDirectory(pathVariable);

    if (!binaryDirectory) return false;

    // A project-local `npx intlayer` may be another version than the global one
    const isGlobalBinary =
      realpathSync(join(binaryDirectory, PROGRAM_NAME)) ===
      realpathSync(binaryPath);

    if (!isGlobalBinary) return false;

    const programPagePath = join(manDirectory, getManPageFileName());
    const sectionDirectory = join(
      binaryDirectory,
      '..',
      'share',
      'man',
      `man${MAN_SECTION}`
    );

    if (
      !existsSync(programPagePath) ||
      isPageInstalled(
        join(sectionDirectory, getManPageFileName()),
        programPagePath
      )
    ) {
      return false;
    }

    linkManPages(manDirectory, sectionDirectory);

    return true;
  } catch {
    return false;
  }
};
