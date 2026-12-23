import { join } from 'node:path';
import type { ExampleServer } from './exampleApps.ts';
import { spawnCommand } from './runCommand.ts';

const READY_TIMEOUT_MILLISECONDS = 60_000;
const POLL_INTERVAL_MILLISECONDS = 200;

/** Not `localhost`: another process may own the same port in IPv4 or IPv6. */
const LOOPBACK_ADDRESS = '127.0.0.1';

/** Server of a built example. */
export type StartedServer = {
  /** Origin of the server, without trailing slash. */
  origin: string;
  stop: () => Promise<void>;
};

/** Asks the system for a free port. */
const getFreePort = async (): Promise<number> => {
  const probe = Bun.serve({
    hostname: LOOPBACK_ADDRESS,
    port: 0,
    fetch: () => new Response(),
  });
  const { port } = probe;
  await probe.stop(true);

  if (port === undefined) throw new Error('No free port found');
  return port;
};

/** Serves a directory the way static hosts serve a single-page app. */
const serveDirectory = (directory: string): StartedServer => {
  const server = Bun.serve({
    hostname: LOOPBACK_ADDRESS,
    port: 0,
    fetch: async (request) => {
      const { pathname } = new URL(request.url);
      const file = Bun.file(join(directory, decodeURIComponent(pathname)));

      return new Response(
        pathname !== '/' && (await file.exists())
          ? file
          : Bun.file(join(directory, 'index.html'))
      );
    },
  });

  return {
    origin: `http://${LOOPBACK_ADDRESS}:${server.port}`,
    stop: () => server.stop(true),
  };
};

/** Starts the server of a built example and waits for its first response. */
export const startExampleServer = async (
  server: ExampleServer,
  exampleDirectory: string
): Promise<StartedServer> => {
  if ('directory' in server) {
    return serveDirectory(join(exampleDirectory, server.directory));
  }

  const port = await getFreePort();
  const origin = `http://localhost:${port}`;
  const command = server.getCommand(port);
  const runningCommand = await spawnCommand({
    command,
    cwd: exampleDirectory,
    environment: { PORT: String(port) },
  });

  const deadline = Date.now() + READY_TIMEOUT_MILLISECONDS;
  while (Date.now() < deadline && runningCommand.getExitCode() === null) {
    try {
      const response = await fetch(origin, {
        signal: AbortSignal.timeout(READY_TIMEOUT_MILLISECONDS),
      });
      await response.body?.cancel();
      return { origin, stop: runningCommand.stop };
    } catch {
      await Bun.sleep(POLL_INTERVAL_MILLISECONDS);
    }
  }

  await runningCommand.stop();
  throw new Error(
    `\`${command.join(' ')}\` never answered on ${origin}\n\n${await runningCommand.readLogTail()}`
  );
};
