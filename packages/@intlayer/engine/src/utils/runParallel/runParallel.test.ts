import { afterEach, beforeEach, describe, expect, it } from 'bun:test';
import { type ChildProcess, spawn } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import { mkdtemp, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { runParallel } from './index';

const RUN_PARALLEL_MODULE = join(import.meta.dir, 'index.ts');
const isWindows = process.platform === 'win32';

let directory: string;

beforeEach(async () => {
  directory = await mkdtemp(join(tmpdir(), 'intlayer run parallel-'));
});

afterEach(() => rm(directory, { recursive: true, force: true }));

const waitUntil = async (condition: () => boolean): Promise<void> => {
  const deadline = Date.now() + 10_000;

  while (!condition()) {
    if (Date.now() > deadline) throw new Error('Condition never met');
    await new Promise((resolveDelay) => setTimeout(resolveDelay, 25));
  }
};

const isRunning = (pid: number): boolean => {
  try {
    process.kill(pid, 0);
    return true;
  } catch {
    return false;
  }
};

const writeScript = async (name: string, content: string): Promise<string> => {
  const path = join(directory, name);
  await writeFile(path, content);
  return path;
};

/** Script starting a grandchild, whose pid it writes once it runs. */
const writeProcessTree = async () => {
  const pidPath = join(directory, 'grandchild.pid');
  const grandchildPath = await writeScript(
    'grandchild.cjs',
    `require('node:fs').writeFileSync(${JSON.stringify(pidPath)}, String(process.pid));
     setInterval(() => {}, 1000);`
  );
  const parentPath = await writeScript(
    'parent.cjs',
    `require('node:child_process').spawn(process.execPath, [${JSON.stringify(grandchildPath)}], { stdio: 'ignore' });
     setInterval(() => {}, 1000);`
  );

  return {
    parentPath,
    waitForGrandchild: async (): Promise<number> => {
      await waitUntil(
        () => existsSync(pidPath) && readFileSync(pidPath, 'utf8') !== ''
      );
      return Number(readFileSync(pidPath, 'utf8'));
    },
  };
};

describe('runParallel', () => {
  it('rejects an empty command', () => {
    expect(() => runParallel('')).toThrow('Invalid command');
    expect(() => runParallel([])).toThrow('Invalid command');
    expect(() => runParallel([' '])).toThrow('Invalid command');
  });

  it('runs a command line through the shell, quotes and spaces included', async () => {
    const outputPath = join(directory, 'output file.json');
    const scriptPath = await writeScript(
      'write arguments.cjs',
      `require('node:fs').writeFileSync(process.argv[2], JSON.stringify(process.argv.slice(3)));`
    );

    await runParallel(
      `node "${scriptPath}" "${outputPath}" "first argument" second && node -e "process.exit(0)"`
    ).result;

    expect(JSON.parse(readFileSync(outputPath, 'utf8'))).toEqual([
      'first argument',
      'second',
    ]);
  });

  it('hands every token over unchanged', async () => {
    const outputPath = join(directory, 'output file.json');
    const scriptPath = await writeScript(
      'write arguments.cjs',
      `require('node:fs').writeFileSync(process.argv[2], JSON.stringify(process.argv.slice(3)));`
    );
    const tokens = ['two words', '--port=3000', 'a&b', 'C:\\folder name\\', ''];

    await runParallel(['node', scriptPath, outputPath, ...tokens]).result;

    expect(JSON.parse(readFileSync(outputPath, 'utf8'))).toEqual(tokens);
  });

  it('adds the variables to the environment', async () => {
    const outputPath = join(directory, 'variable.txt');
    const scriptPath = await writeScript(
      'write-variable.cjs',
      `require('node:fs').writeFileSync(process.argv[2], process.env.RUN_PARALLEL_TEST);`
    );

    await runParallel(['node', scriptPath, outputPath], {
      env: { RUN_PARALLEL_TEST: 'value' },
    }).result;

    expect(readFileSync(outputPath, 'utf8')).toBe('value');
  });

  it.each([[130], [143]])(
    'treats the exit code %i as a graceful stop',
    async (exitCode) => {
      await runParallel(`node -e "process.exit(${exitCode})"`).result;
    }
  );

  it('rejects with the exit code of a failing command', async () => {
    await expect(
      runParallel('node -e "process.exit(7)"').result
    ).rejects.toMatchObject({ code: 7 });
  });

  it('rejects when the command does not exist', async () => {
    await expect(
      runParallel(['intlayer-missing-command', 'argument']).result
    ).rejects.toThrow();
  });

  it('removes its process listeners once the command stops', async () => {
    const countListeners = () =>
      ['exit', 'SIGINT', 'SIGTERM'].map((event) =>
        process.listenerCount(event)
      );
    const initialCounts = countListeners();

    await runParallel('node -e "process.exit(0)"').result;
    await runParallel(['intlayer-missing-command', 'argument']).result.catch(
      () => {}
    );

    expect(countListeners()).toEqual(initialCounts);
  });

  it('kills the whole process tree', async () => {
    const { parentPath, waitForGrandchild } = await writeProcessTree();
    const { kill, result } = runParallel(['node', parentPath]);
    const grandchildPid = await waitForGrandchild();

    kill();
    await result.catch(() => {});

    await waitUntil(() => !isRunning(grandchildPid));
  }, 20_000);
});

// Windows cannot deliver a signal to another process: `process.kill` ends it
describe.skipIf(isWindows)('runParallel stopped by a signal', () => {
  /** Runs a host process that starts the process tree with `runParallel`. */
  const startHost = async (parentPath: string, setup = '') => {
    const hostPath = await writeScript(
      'host.ts',
      `import { runParallel } from ${JSON.stringify(RUN_PARALLEL_MODULE)};
       ${setup}
       runParallel(['node', ${JSON.stringify(parentPath)}]).result.catch(() => {});`
    );
    const host: ChildProcess = spawn(process.execPath, [hostPath], {
      stdio: ['ignore', 'pipe', 'inherit'],
    });
    let output = '';
    host.stdout?.on('data', (chunk: Buffer) => {
      output += chunk.toString();
    });
    const stopped = new Promise<{
      code: number | null;
      signal: NodeJS.Signals | null;
      output: string;
    }>((resolveStopped) => {
      host.on('close', (code, signal) =>
        resolveStopped({ code, signal, output })
      );
    });

    return { host, stopped };
  };

  it.each([['SIGINT'], ['SIGTERM']] as const)(
    'stops the tree, then the host, on %s',
    async (signal) => {
      const { parentPath, waitForGrandchild } = await writeProcessTree();
      const { host, stopped } = await startHost(parentPath);
      const grandchildPid = await waitForGrandchild();

      host.kill(signal);

      expect((await stopped).signal).toBe(signal);
      await waitUntil(() => !isRunning(grandchildPid));
    },
    20_000
  );

  it('leaves the shutdown to the other listeners of the host', async () => {
    const { parentPath, waitForGrandchild } = await writeProcessTree();
    const { host, stopped } = await startHost(
      parentPath,
      `process.on('SIGINT', () => {
         console.log('shutdown');
         setTimeout(() => process.exit(3), 200);
       });`
    );
    const grandchildPid = await waitForGrandchild();

    host.kill('SIGINT');

    const { code, output } = await stopped;
    expect(code).toBe(3);
    expect(output.trim()).toBe('shutdown');
    await waitUntil(() => !isRunning(grandchildPid));
  }, 20_000);
});
