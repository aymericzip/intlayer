/**
 * Entry point of `Dockerfile.vercel`.
 *
 * The app starts before `intlayer live`: Vercel holds the first request until
 * port 80 listens, so a visitor waking the container up waits for the page
 * instead of getting the 503 of a proxy whose app is not ready.
 */
import { type ChildProcess, spawn } from 'node:child_process';
import { readdir, readFile, writeFile } from 'node:fs/promises';
import { connect } from 'node:net';
import { delimiter, join } from 'node:path';
import { setTimeout as wait } from 'node:timers/promises';

const PUBLIC_PORT = Number(process.env.PORT ?? 80);
const APPLICATION_PORT = 4173;
const APPLICATION_COMMAND = [
  'vite',
  'preview',
  '--port',
  String(APPLICATION_PORT),
  '--strictPort',
];
const STARTUP_TIMEOUT_MS = 30_000;

/** Folders holding the build, where the client id is written. */
const BUILD_DIRECTORIES = ['dist'];

/**
 * Value of INTLAYER_CLIENT_ID during the image build (`Dockerfile.vercel`). As
 * long as a real id: file sizes computed by the build stay right.
 */
const CLIENT_ID_PLACEHOLDER = '__INTLAYER_CLIENT_ID_32_CHARS___';

const projectDirectory = join(import.meta.dirname, '..');

/**
 * Vercel gives its environment variables to the running container, not to the
 * image build: writes the public access key id in the build. The secret never
 * goes there.
 */
const writeClientId = async (): Promise<void> => {
  const clientId = process.env.INTLAYER_CLIENT_ID ?? '';

  // The id lands inside JavaScript strings
  if (!/^[\da-f]{32}$/.test(clientId)) {
    throw new Error(
      'Set INTLAYER_CLIENT_ID to the client id of an access key (32 characters)'
    );
  }

  for (const buildDirectory of BUILD_DIRECTORIES) {
    const directory = join(projectDirectory, buildDirectory);
    const filePaths = (await readdir(directory, { recursive: true }))
      .filter((filePath) => /\.([cm]?js|html|json|rsc|body)$/.test(filePath))
      .map((filePath) => join(directory, filePath));

    await Promise.all(
      filePaths.map(async (filePath) => {
        const content = await readFile(filePath, 'utf8').catch(() => '');

        if (!content.includes(CLIENT_ID_PLACEHOLDER)) return;

        await writeFile(
          filePath,
          content.replaceAll(CLIENT_ID_PLACEHOLDER, clientId)
        );
      })
    );
  }
};

/** Whether a server accepts connections on `port`. */
const isListening = (port: number): Promise<boolean> =>
  new Promise((resolve) => {
    const socket = connect(port, 'localhost');

    socket.once('connect', () => {
      socket.destroy();
      resolve(true);
    });
    socket.once('error', () => resolve(false));
  });

const waitUntilListening = async (port: number): Promise<void> => {
  const deadline = Date.now() + STARTUP_TIMEOUT_MS;

  while (!(await isListening(port))) {
    if (Date.now() > deadline) {
      throw new Error(`Nothing listens on port ${port}`);
    }
    await wait(50);
  }
};

const childProcesses: ChildProcess[] = [];

const stop = (exitCode: number): never => {
  for (const childProcess of childProcesses) childProcess.kill('SIGTERM');
  process.exit(exitCode);
};

/** Starts a command of the project. The container stops with either of them. */
const start = (
  [command, ...commandArguments]: string[],
  environment: Record<string, string> = {}
): void => {
  if (!command) throw new Error('No command to start');

  const binaryDirectory = join(projectDirectory, 'node_modules/.bin');
  const childProcess = spawn(command, commandArguments, {
    cwd: projectDirectory,
    stdio: 'inherit',
    env: {
      ...process.env,
      PATH: `${binaryDirectory}${delimiter}${process.env.PATH ?? ''}`,
      ...environment,
    },
  });

  childProcess.once('exit', (exitCode) => stop(exitCode ?? 1));
  childProcess.once('error', (error) => {
    console.error(error);
    stop(1);
  });
  childProcesses.push(childProcess);
};

process.once('SIGTERM', () => stop(0));
process.once('SIGINT', () => stop(0));

await writeClientId();
start(APPLICATION_COMMAND, {
  PORT: String(APPLICATION_PORT),
  // Where the app server reads the live content of the pages it renders
  INTLAYER_LIVE_SYNC_URL: `http://127.0.0.1:${PUBLIC_PORT}`,
});
await waitUntilListening(APPLICATION_PORT);
start(['intlayer', 'live', `${PUBLIC_PORT}:${APPLICATION_PORT}`]);
