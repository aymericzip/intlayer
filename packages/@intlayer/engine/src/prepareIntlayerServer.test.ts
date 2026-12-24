import { afterEach, beforeEach, describe, expect, it, vi } from 'bun:test';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import packageJson from '@intlayer/config/package.json' with { type: 'json' };
import type { IntlayerConfig } from '@intlayer/types/config';
import { OutdatedProjectError } from './assertV10Project';
import {
  getIsDevWatcherCommand,
  getIsServerDevelopment,
  prepareIntlayerServer,
} from './prepareIntlayerServer';

const {
  getProcessChainCommandsMock,
  listContentFilesMock,
  prepareIntlayerMock,
  prepareMemoryOutputMock,
  startContentWatcherMock,
} = vi.hoisted(() => ({
  listContentFilesMock: vi.fn(async (): Promise<string[]> => []),
  prepareMemoryOutputMock: vi.fn(async (): Promise<number> => 1),
  prepareIntlayerMock: vi.fn(async (): Promise<void> => {}),
  getProcessChainCommandsMock: vi.fn(async (): Promise<string[]> => []),
  startContentWatcherMock: vi.fn(),
}));

vi.mock('./utils/getProcessChainCommands', () => ({
  getProcessChainCommands: getProcessChainCommandsMock,
}));

vi.mock('./prepareIntlayer', () => ({
  prepareIntlayer: prepareIntlayerMock,
}));

vi.mock('./prepareMemoryOutput', () => ({
  prepareMemoryOutput: prepareMemoryOutputMock,
}));

vi.mock('./listDictionariesPath', () => ({
  listContentFiles: listContentFilesMock,
}));

vi.mock('./utils/startContentWatcher', () => ({
  startContentWatcher: startContentWatcherMock,
}));

describe('getIsDevWatcherCommand', () => {
  it.each([
    'node /app/node_modules/.bin/nodemon src/index.ts',
    'node /app/node_modules/nodemon/bin/nodemon.js --exec ts-node src/index.ts',
    'nodemon',
    'node /app/node_modules/.bin/tsx watch src/index.ts',
    'node /app/node_modules/tsx/dist/cli.mjs watch src/index.ts',
    'node /app/node_modules/.bin/ts-node-dev --respawn src/index.ts',
    'node /app/node_modules/.bin/tsnd src/index.ts',
    'node /app/node_modules/.bin/node-dev src/index.js',
    'node /app/node_modules/.bin/tsc-watch --onSuccess "node dist/index.js"',
    'node --watch src/index.js',
    'node --watch-path=./src src/index.js',
    'bun --hot src/index.ts',
    'node /app/node_modules/.bin/nest start --watch',
    'deno run -A --watch src/index.ts',
    'deno serve --watch src/main.ts',
    'watchexec -r -e ts -- node dist/index.js',
    'entr -r node dist/index.js',
    'node /app/node_modules/.bin/chokidar src -c "node dist/index.js"',
    'node /app/node_modules/.bin/tsup src/index.ts --watch --onSuccess "node dist"',
    'node /app/node_modules/tsup/dist/cli-default.js -w --onSuccess "node dist"',
    'node /app/node_modules/tsdown/dist/run.mjs --watch --on-success "node dist/index.mjs"',
    'node /app/node_modules/.bin/tsdown -w --on-success "node dist/index.mjs"',
    'tsdown src/index.ts -w',
    'node /app/node_modules/.bin/supervisor dist/index.js',
  ])('detects `%s`', (command) => {
    expect(getIsDevWatcherCommand(command)).toBe(true);
  });

  it.each([
    'node dist/index.js',
    'bun dist/index.mjs',
    'node /app/node_modules/.bin/tsx src/index.ts',
    'node /app/node_modules/.bin/tsx src/watch.ts',
    'node /app/node_modules/.bin/pm2 start dist/index.js',
    '/bin/zsh -l',
    'node src/nodemon-config.js',
    'deno run -A src/index.ts',
    '/usr/bin/python3 /usr/bin/supervisord -n',
    'node /app/node_modules/.bin/tsdown',
    'node /app/node_modules/.bin/tsdown -W',
    'node /app/node_modules/.bin/tsup src/index.ts',
    'grep -w watch file.txt',
  ])('ignores `%s`', (command) => {
    expect(getIsDevWatcherCommand(command)).toBe(false);
  });
});

describe('getIsServerDevelopment', () => {
  const originalExecArgv = process.execArgv;

  beforeEach(() => {
    // Neutralise the signals of the runner itself (`bun run test`, …).
    vi.stubEnv('NODE_ENV', undefined);
    vi.stubEnv('npm_lifecycle_event', undefined);
    vi.stubEnv('WATCH_REPORT_DEPENDENCIES', undefined);
    vi.stubEnv('TS_NODE_DEV', undefined);
    vi.stubEnv('INTLAYER_WATCH', undefined);
    process.execArgv = [];
    getProcessChainCommandsMock.mockReset();
    getProcessChainCommandsMock.mockResolvedValue([]);
  });

  afterEach(() => {
    vi.unstubAllEnvs();
    process.execArgv = originalExecArgv;
  });

  it.each([
    ['development', true],
    ['production', false],
    ['test', false],
    ['staging', false],
  ])('follows NODE_ENV=%s → %s', async (nodeEnv, expected) => {
    vi.stubEnv('NODE_ENV', nodeEnv);
    // A set NODE_ENV wins over any other signal.
    process.execArgv = ['--watch'];
    getProcessChainCommandsMock.mockResolvedValue(['nodemon']);

    expect(await getIsServerDevelopment()).toBe(expected);
  });

  it('does not watch a plain `bun dist/index.mjs` without NODE_ENV', async () => {
    getProcessChainCommandsMock.mockResolvedValue(['-zsh']);

    expect(await getIsServerDevelopment()).toBe(false);
  });

  it('does not watch a `start` script without NODE_ENV', async () => {
    vi.stubEnv('npm_lifecycle_event', 'start');
    getProcessChainCommandsMock.mockResolvedValue([
      'sh -c bun dist/index.mjs',
      'bun run start',
    ]);

    expect(await getIsServerDevelopment()).toBe(false);
  });

  it.each([['--watch'], ['--hot'], ['--watch-path=./src']])(
    'watches under the `%s` runtime flag',
    async (flag) => {
      process.execArgv = [flag];

      expect(await getIsServerDevelopment()).toBe(true);
      // The cheap signal answers without listing processes.
      expect(getProcessChainCommandsMock).not.toHaveBeenCalled();
    }
  );

  it.each([['WATCH_REPORT_DEPENDENCIES'], ['TS_NODE_DEV']])(
    'watches when a restarting watcher sets %s',
    async (envVar) => {
      vi.stubEnv(envVar, '1');

      expect(await getIsServerDevelopment()).toBe(true);
    }
  );

  it.each([['dev'], ['start:dev'], ['dev:api'], ['watch']])(
    'watches under the `%s` package script',
    async (scriptName) => {
      vi.stubEnv('npm_lifecycle_event', scriptName);

      expect(await getIsServerDevelopment()).toBe(true);
    }
  );

  it('watches under nodemon started directly, through a shell', async () => {
    getProcessChainCommandsMock.mockResolvedValue([
      'sh -c ts-node src/index.ts',
      'node /app/node_modules/.bin/nodemon --exec ts-node src/index.ts',
      '-zsh',
    ]);

    expect(await getIsServerDevelopment()).toBe(true);
  });

  it.each([
    ['true', 'production', true],
    ['1', 'production', true],
    ['false', 'development', false],
    ['0', 'development', false],
  ])(
    'lets INTLAYER_WATCH=%s override NODE_ENV=%s → %s',
    async (override, nodeEnv, expected) => {
      vi.stubEnv('INTLAYER_WATCH', override);
      vi.stubEnv('NODE_ENV', nodeEnv);

      expect(await getIsServerDevelopment()).toBe(expected);
    }
  );

  it('watches under `deno run --watch`, which restarts in-process', async () => {
    getProcessChainCommandsMock.mockResolvedValue([
      'deno run -A --watch src/index.ts',
      '-zsh',
    ]);

    expect(await getIsServerDevelopment()).toBe(true);
  });
});

describe('prepareIntlayerServer', () => {
  it('reads the process list once per process, however often it registers', async () => {
    vi.stubEnv('NODE_ENV', undefined);
    vi.stubEnv('npm_lifecycle_event', undefined);
    vi.stubEnv('INTLAYER_WATCH', undefined);
    getProcessChainCommandsMock.mockReset();
    getProcessChainCommandsMock.mockResolvedValue(['nodemon dist/index.js']);

    const configuration = {
      build: { watch: true },
      system: { mainDir: '/missing/main', cacheDir: '/missing/cache' },
    } as unknown as IntlayerConfig;

    prepareIntlayerServer(configuration, { label: 'fastify-intlayer' });
    prepareIntlayerServer(configuration, { label: 'fastify-intlayer' });
    prepareIntlayerServer(configuration, { label: 'fastify-intlayer' });

    await vi.waitFor(() =>
      expect(startContentWatcherMock).toHaveBeenCalledTimes(3)
    );
    expect(getProcessChainCommandsMock).toHaveBeenCalledTimes(1);

    vi.unstubAllEnvs();
  });

  describe('waitForDictionaries', () => {
    let rootDir: string;
    let configuration: IntlayerConfig;

    const writeOutput = (version: string): void => {
      const { cacheDir, mainDir } = configuration.system;
      mkdirSync(mainDir, { recursive: true });
      mkdirSync(cacheDir, { recursive: true });
      writeFileSync(join(mainDir, 'dictionaries.cjs'), '');
      writeFileSync(join(cacheDir, 'intlayer-version.txt'), version);
    };

    beforeEach(() => {
      rootDir = mkdtempSync(join(tmpdir(), 'intlayer-prepare-server-'));
      configuration = {
        build: { watch: false },
        system: {
          mainDir: join(rootDir, 'main'),
          cacheDir: join(rootDir, 'cache'),
        },
      } as unknown as IntlayerConfig;
    });

    afterEach(() => {
      rmSync(rootDir, { recursive: true, force: true });
      prepareIntlayerMock.mockClear();
      prepareMemoryOutputMock.mockClear();
    });

    it('holds the requests until the first build ends', async () => {
      const { promise, resolve } = Promise.withResolvers<void>();
      prepareIntlayerMock.mockReturnValueOnce(promise);

      const waitForDictionaries = prepareIntlayerServer(configuration, {
        label: 'hono-intlayer',
      });
      const pendingDictionaries = waitForDictionaries();

      expect(pendingDictionaries).toBeInstanceOf(Promise);

      resolve();
      await pendingDictionaries;

      expect(waitForDictionaries()).toBeUndefined();
    });

    it('serves the existing dictionaries without waiting', () => {
      writeOutput(packageJson.version);

      const waitForDictionaries = prepareIntlayerServer(configuration, {
        label: 'hono-intlayer',
      });

      expect(waitForDictionaries()).toBeUndefined();
    });

    it('waits when another version built them, as they get cleaned', () => {
      writeOutput('0.0.1');
      listContentFilesMock.mockResolvedValueOnce(['home.content.ts']);

      const waitForDictionaries = prepareIntlayerServer(configuration, {
        label: 'hono-intlayer',
      });

      expect(waitForDictionaries()).toBeInstanceOf(Promise);
    });

    it('keeps shipped dictionaries that no source can build again', async () => {
      writeOutput('0.0.1');

      await prepareIntlayerServer(configuration, { label: 'hono-intlayer' })();

      expect(prepareIntlayerMock).not.toHaveBeenCalled();
    });

    it.each(['EROFS', 'EACCES', 'EPERM'])(
      'builds in memory when the disk refuses writes (%s)',
      async (code: string) => {
        prepareIntlayerMock.mockRejectedValueOnce(
          Object.assign(new Error(code), { code })
        );

        await prepareIntlayerServer(configuration, {
          label: 'hono-intlayer',
        })();

        expect(prepareMemoryOutputMock).toHaveBeenCalledTimes(1);
      }
    );

    it('builds in memory when the disk refuses new directories (Vercel)', async () => {
      prepareIntlayerMock.mockRejectedValueOnce(
        Object.assign(new Error('ENOENT'), { code: 'ENOENT', syscall: 'mkdir' })
      );

      await prepareIntlayerServer(configuration, { label: 'hono-intlayer' })();

      expect(prepareMemoryOutputMock).toHaveBeenCalledTimes(1);
    });

    it('serves the disk rather than memory when it can', async () => {
      writeOutput(packageJson.version);
      prepareIntlayerMock.mockRejectedValueOnce(
        Object.assign(new Error('EROFS'), { code: 'EROFS' })
      );

      prepareIntlayerServer(configuration, { label: 'hono-intlayer' });
      await Bun.sleep(5);

      expect(prepareMemoryOutputMock).not.toHaveBeenCalled();
    });

    it('stops the process on a project in the v9 format', async () => {
      const exitSpy = vi
        .spyOn(process, 'exit')
        .mockImplementation(
          (() => undefined) as unknown as typeof process.exit
        );

      const errorSpy = vi.spyOn(console, 'error').mockImplementation(() => {});

      prepareIntlayerMock.mockRejectedValueOnce(
        new OutdatedProjectError('v9 format')
      );
      prepareIntlayerServer(configuration, { label: 'test', watch: false });
      await new Promise((resolve) => setTimeout(resolve, 10));

      const exitCalls = exitSpy.mock.calls;
      const errorCalls = errorSpy.mock.calls;
      exitSpy.mockRestore();
      errorSpy.mockRestore();

      expect(exitCalls).toEqual([[1]]);
      expect(errorCalls[0]).toEqual(['v9 format']);
    });

    it('releases the requests when the build fails', async () => {
      prepareIntlayerMock.mockRejectedValueOnce(new Error('read-only'));

      const waitForDictionaries = prepareIntlayerServer(configuration, {
        label: 'hono-intlayer',
      });
      await waitForDictionaries();

      expect(waitForDictionaries()).toBeUndefined();
    });
  });
});
