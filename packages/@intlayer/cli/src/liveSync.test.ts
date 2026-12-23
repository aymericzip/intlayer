import { afterEach, beforeEach, describe, expect, it } from 'bun:test';
import { spawn } from 'node:child_process';
import { mkdtemp, rm, writeFile } from 'node:fs/promises';
import { createServer } from 'node:http';
import type { AddressInfo } from 'node:net';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const LIVE_SYNC_MODULE = join(import.meta.dir, 'liveSync.ts');

let projectDirectory: string;

beforeEach(async () => {
  projectDirectory = await mkdtemp(join(tmpdir(), 'intlayer-live-sync-'));
  await writeFile(join(projectDirectory, 'package.json'), '{}');
  await writeFile(
    join(projectDirectory, 'intlayer.config.json'),
    JSON.stringify({ log: { mode: 'disabled' } })
  );
});

afterEach(() => rm(projectDirectory, { recursive: true, force: true }));

const getFreePort = () =>
  new Promise<number>((resolvePort) => {
    const server = createServer().listen(0, () => {
      const { port } = server.address() as AddressInfo;
      server.close(() => resolvePort(port));
    });
  });

/** Runs `intlayer live <ports> --with <command>` until it stops. */
const runLiveSync = async (command: string): Promise<number | null> => {
  const ports = `${await getFreePort()}:${await getFreePort()}`;
  const options = {
    ports,
    with: command,
    configOptions: { baseDir: projectDirectory },
  };
  const script = `
    const { liveSync } = await import(${JSON.stringify(LIVE_SYNC_MODULE)});
    await liveSync(${JSON.stringify(options)});
  `;

  return await new Promise((resolveExit) => {
    spawn(process.execPath, ['-e', script], {
      cwd: projectDirectory,
      stdio: 'ignore',
    }).on('exit', resolveExit);
  });
};

describe('liveSync with an application', () => {
  it.each([[7], [0]])(
    'stops with the exit code of the application (%i)',
    async (exitCode) => {
      expect(await runLiveSync(`node -e "process.exit(${exitCode})"`)).toBe(
        exitCode
      );
    },
    20_000
  );
});
