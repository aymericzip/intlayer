import { spawnSync } from 'node:child_process';
import {
  lstatSync,
  readlinkSync,
  symlinkSync,
  mkdirSync,
  mkdtempSync,
  readdirSync,
  realpathSync,
  writeFileSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import { delimiter, join } from 'node:path';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  getDefaultManInstallDirectory,
  installManPages,
  linkGlobalManPages,
  openManPage,
} from './man';

vi.mock('node:child_process', () => ({ spawnSync: vi.fn() }));

vi.mock('@intlayer/config/logger', () => ({
  colorizePath: (path: string) => path,
  logger: vi.fn(),
  v: 'v',
  x: 'x',
}));

const spawnSyncMock = vi.mocked(spawnSync);

/** Mocks `manpath` (and `man`) to succeed, `manpath` printing `manPath`. */
const mockSpawn = (manPath: string[]): void => {
  spawnSyncMock.mockImplementation(
    (command) =>
      ({
        status: 0,
        stdout: command === 'manpath' ? `${manPath.join(':')}\n` : '',
      }) as unknown as ReturnType<typeof spawnSync>
  );
};

const createManDirectory = (): string => {
  const manDirectory = mkdtempSync(join(tmpdir(), 'intlayer-man-'));

  writeFileSync(join(manDirectory, 'intlayer.1'), '.TH INTLAYER 1');
  writeFileSync(join(manDirectory, 'intlayer-fill.1'), '.TH INTLAYER-FILL 1');

  return manDirectory;
};

describe('openManPage', () => {
  beforeEach(() => {
    process.exitCode = undefined;
  });

  afterEach(() => {
    process.exitCode = undefined;
  });

  it('opens the page of a command with man', () => {
    mockSpawn([]);
    const manDirectory = createManDirectory();

    openManPage({ command: 'fill', manDirectory });

    expect(spawnSyncMock).toHaveBeenCalledWith(
      'man',
      [join(manDirectory, 'intlayer-fill.1')],
      { stdio: 'inherit' }
    );
    expect(process.exitCode).toBeUndefined();
  });

  it('opens the program page without a command', () => {
    mockSpawn([]);
    const manDirectory = createManDirectory();

    openManPage({ manDirectory });

    expect(spawnSyncMock).toHaveBeenCalledWith(
      'man',
      [join(manDirectory, 'intlayer.1')],
      { stdio: 'inherit' }
    );
  });

  it('fails without running man for an unknown command', () => {
    openManPage({ command: 'unknown', manDirectory: createManDirectory() });

    expect(spawnSyncMock).not.toHaveBeenCalled();
    expect(process.exitCode).toBe(1);
  });

  it('fails when man is not installed', () => {
    spawnSyncMock.mockReturnValue({
      error: new Error('spawn man ENOENT'),
    } as unknown as ReturnType<typeof spawnSync>);

    openManPage({ command: 'fill', manDirectory: createManDirectory() });

    expect(process.exitCode).toBe(1);
  });
});

/** Creates a folder holding an `intlayer` binary. */
const createBinaryDirectory = (...segments: string[]): string => {
  const binaryDirectory = join(
    mkdtempSync(join(tmpdir(), 'intlayer-path-')),
    ...segments
  );

  mkdirSync(binaryDirectory, { recursive: true });
  writeFileSync(join(binaryDirectory, 'intlayer'), '#!/usr/bin/env node');

  return binaryDirectory;
};

describe('getDefaultManInstallDirectory', () => {
  it('targets share/man next to the global binary found in PATH', () => {
    const projectBinaryDirectory = createBinaryDirectory(
      'node_modules',
      '.bin'
    );
    const globalBinaryDirectory = createBinaryDirectory('.bun', 'bin');
    const pathVariable = [
      projectBinaryDirectory,
      tmpdir(),
      globalBinaryDirectory,
    ].join(delimiter);

    expect(getDefaultManInstallDirectory(pathVariable)).toBe(
      join(globalBinaryDirectory, '..', 'share', 'man')
    );
  });

  it('returns nothing when only a project-local binary is in PATH', () => {
    expect(
      getDefaultManInstallDirectory(
        createBinaryDirectory('node_modules', '.bin')
      )
    ).toBeUndefined();
  });
});

describe('installManPages', () => {
  beforeEach(() => {
    process.exitCode = undefined;
  });

  afterEach(() => {
    process.exitCode = undefined;
  });

  it('links every page into the man1 folder', () => {
    const manDirectory = createManDirectory();
    const directory = mkdtempSync(join(tmpdir(), 'intlayer-share-man-'));
    mockSpawn([realpathSync(directory)]);

    const pageNames = installManPages({ directory, manDirectory });

    expect(pageNames.sort()).toEqual(['intlayer-fill.1', 'intlayer.1']);
    expect(readdirSync(join(directory, 'man1')).sort()).toEqual([
      'intlayer-fill.1',
      'intlayer.1',
    ]);
    expect(
      lstatSync(join(directory, 'man1', 'intlayer.1')).isSymbolicLink()
    ).toBe(true);
  });

  it('replaces the pages of a previous install', () => {
    const manDirectory = createManDirectory();
    const directory = mkdtempSync(join(tmpdir(), 'intlayer-share-man-'));
    mkdirSync(join(directory, 'man1'));
    writeFileSync(join(directory, 'man1', 'intlayer.1'), 'old page');
    mockSpawn([]);

    installManPages({ directory, manDirectory });

    expect(
      lstatSync(join(directory, 'man1', 'intlayer.1')).isSymbolicLink()
    ).toBe(true);
  });

  it('reports a folder it cannot write to instead of throwing', () => {
    const directory = join(
      mkdtempSync(join(tmpdir(), 'intlayer-share-man-')),
      'file'
    );
    writeFileSync(directory, 'not a folder');

    expect(
      installManPages({ directory, manDirectory: createManDirectory() })
    ).toEqual([]);
    expect(process.exitCode).toBe(1);
  });

  it('fails when intlayer is not installed globally', () => {
    vi.stubEnv('PATH', createBinaryDirectory('node_modules', '.bin'));

    try {
      expect(installManPages({ manDirectory: createManDirectory() })).toEqual(
        []
      );
      expect(process.exitCode).toBe(1);
    } finally {
      vi.unstubAllEnvs();
    }
  });
});

/** Global prefix whose `bin/intlayer` links to a script, like npm and Bun. */
const createGlobalPrefix = (): { binaryPath: string; prefix: string } => {
  const prefix = mkdtempSync(join(tmpdir(), 'intlayer-prefix-'));
  const scriptPath = join(prefix, 'lib', 'script.cjs');
  const binaryPath = join(prefix, 'bin', 'intlayer');

  mkdirSync(join(prefix, 'lib'));
  mkdirSync(join(prefix, 'bin'));
  writeFileSync(scriptPath, '#!/usr/bin/env node');
  symlinkSync(scriptPath, binaryPath);

  return { binaryPath, prefix };
};

describe('linkGlobalManPages', () => {
  it('links the pages next to the global binary it runs from', () => {
    const { binaryPath, prefix } = createGlobalPrefix();
    const manDirectory = createManDirectory();

    expect(
      linkGlobalManPages({
        binaryPath,
        pathVariable: join(prefix, 'bin'),
        manDirectory,
      })
    ).toBe(true);
    expect(
      readlinkSync(join(prefix, 'share', 'man', 'man1', 'intlayer-fill.1'))
    ).toBe(join(manDirectory, 'intlayer-fill.1'));
  });

  it('does nothing once the pages of this version are linked', () => {
    const { binaryPath, prefix } = createGlobalPrefix();
    const options = {
      binaryPath,
      pathVariable: join(prefix, 'bin'),
      manDirectory: createManDirectory(),
    };

    linkGlobalManPages(options);

    expect(linkGlobalManPages(options)).toBe(false);
  });

  it('relinks the pages of another version', () => {
    const { binaryPath, prefix } = createGlobalPrefix();
    const pathVariable = join(prefix, 'bin');
    const manDirectory = createManDirectory();

    linkGlobalManPages({
      binaryPath,
      pathVariable,
      manDirectory: createManDirectory(),
    });

    expect(linkGlobalManPages({ binaryPath, pathVariable, manDirectory })).toBe(
      true
    );
    expect(
      readlinkSync(join(prefix, 'share', 'man', 'man1', 'intlayer.1'))
    ).toBe(join(manDirectory, 'intlayer.1'));
  });

  it('ignores a project-local binary', () => {
    const { prefix } = createGlobalPrefix();
    const localBinaryPath = join(
      createBinaryDirectory('node_modules', '.bin'),
      'intlayer'
    );

    expect(
      linkGlobalManPages({
        binaryPath: localBinaryPath,
        pathVariable: join(prefix, 'bin'),
        manDirectory: createManDirectory(),
      })
    ).toBe(false);
    expect(readdirSync(prefix).sort()).toEqual(['bin', 'lib']);
  });

  it('never throws when the folder cannot be written', () => {
    const { binaryPath, prefix } = createGlobalPrefix();
    writeFileSync(join(prefix, 'share'), 'not a folder');

    expect(
      linkGlobalManPages({
        binaryPath,
        pathVariable: join(prefix, 'bin'),
        manDirectory: createManDirectory(),
      })
    ).toBe(false);
  });
});
