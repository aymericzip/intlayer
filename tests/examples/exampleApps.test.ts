/**
 * Builds every app of `examples/`, starts it, and checks that it answers in
 * several locales. The workspace packages must be built first.
 *
 * - All the apps: `bun run test:examples`
 * - One app: `bun run test:examples -t vite-react-app`
 * - A part of them: `EXAMPLES_SHARD=1/4 bun run test:examples`
 */
import { afterAll, beforeAll, describe, expect, it } from 'bun:test';
import { readdir, rm } from 'node:fs/promises';
import { join } from 'node:path';
import type { ExampleApp, RequestCheck } from './exampleApps.ts';
import { exampleApps } from './exampleApps.ts';
import { preserveDirectories } from './preserveDirectories.ts';
import { normalizeText, readPageText } from './readPageText.ts';
import { runCommand } from './runCommand.ts';
import { selectShard } from './selectShard.ts';
import { startExampleServer } from './startExampleServer.ts';
import type { StartedServer } from './startExampleServer.ts';
import { switchLocaleInBrowser } from './switchLocaleInBrowser.ts';

const EXAMPLES_DIRECTORY = join(import.meta.dirname, '../../examples');

const BUILD_TIMEOUT_MILLISECONDS = 10 * 60_000;
/** Two starts of 60 s, see `startExampleServer`. */
const START_TIMEOUT_MILLISECONDS = 150_000;
const REQUEST_TIMEOUT_MILLISECONDS = 30_000;
const BROWSER_TIMEOUT_MILLISECONDS = 60_000;

const HTML_LANG_PATTERN = /<html[^>]*\slang="?([^"\s>]+)/;

const getRequestLabel = ({
  method = 'GET',
  path,
  headers = {},
}: RequestCheck): string =>
  [
    method,
    path,
    ...Object.entries(headers).map(([name, value]) => `(${name}: ${value})`),
  ].join(' ');

const checkRequest = async (
  origin: string,
  { path, method, headers, form, status = 200, lang, text }: RequestCheck
): Promise<void> => {
  const response = await fetch(`${origin}${path}`, {
    method,
    headers,
    body: form && new URLSearchParams(form),
  });
  const body = await response.text();
  const isHtml = response.headers.get('content-type')?.includes('text/html');

  expect(response.status).toBe(status);
  if (lang) expect(HTML_LANG_PATTERN.exec(body)?.[1]).toBe(lang);
  if (text) {
    expect(isHtml ? readPageText(body) : normalizeText(body)).toContain(text);
  }
};

const describeExampleApp = ({
  name,
  skipReason,
  buildCommands = [['bun', 'run', 'build']],
  extractionDirectories = [],
  server,
  requests = [],
  browser,
  outputs = [],
}: ExampleApp): void => {
  if (skipReason) {
    it.skip(`${name}: ${skipReason}`, () => {});
    return;
  }

  describe(name, () => {
    const directory = join(EXAMPLES_DIRECTORY, name);
    let restoreDirectories: (() => Promise<void>) | undefined;
    let startedServer: StartedServer | undefined;
    let isBuilt = false;

    const getOrigin = (): string => {
      if (!startedServer) throw new Error(`${name} did not start`);
      return startedServer.origin;
    };

    beforeAll(async () => {
      restoreDirectories = await preserveDirectories(
        directory,
        extractionDirectories
      );
    });

    afterAll(async () => {
      await startedServer?.stop();
      await restoreDirectories?.();
    });

    it(
      'builds from a fresh clone',
      async () => {
        // Generated types and dictionaries, absent from a clone: leftovers
        // would hide a build that depends on them
        await rm(join(directory, '.intlayer'), {
          recursive: true,
          force: true,
          maxRetries: 5,
        });

        for (const command of buildCommands) {
          await runCommand({
            command,
            cwd: directory,
            timeoutMilliseconds: BUILD_TIMEOUT_MILLISECONDS,
          });
        }
        isBuilt = true;
      },
      BUILD_TIMEOUT_MILLISECONDS * buildCommands.length + 10_000
    );

    for (const { file, texts } of outputs) {
      it(`generates ${file}`, async () => {
        const content = await Bun.file(join(directory, file)).text();

        for (const text of texts) expect(content).toContain(text);
      });
    }

    if (!server) return;

    it(
      'starts',
      async () => {
        // An older build would answer in place of the one that failed
        if (!isBuilt) throw new Error(`${name} did not build`);
        startedServer = await startExampleServer(server, directory);
      },
      START_TIMEOUT_MILLISECONDS
    );

    for (const request of requests) {
      it(
        `answers ${getRequestLabel(request)}`,
        () => checkRequest(getOrigin(), request),
        REQUEST_TIMEOUT_MILLISECONDS
      );
    }

    if (!browser) return;

    it(
      'switches the locale in a browser',
      () =>
        switchLocaleInBrowser({
          ...browser,
          url: `${getOrigin()}${browser.path}`,
        }),
      BROWSER_TIMEOUT_MILLISECONDS
    );
  });
};

describe('examples', () => {
  it('has an integration test for every app', async () => {
    const entries = await readdir(EXAMPLES_DIRECTORY, { withFileTypes: true });
    const directories = entries
      .filter((entry) => entry.isDirectory() && !entry.name.startsWith('.'))
      .map(({ name }) => name);

    expect(exampleApps.map(({ name }) => name).sort()).toEqual(
      directories.sort()
    );
  });
});

selectShard(exampleApps, process.env.EXAMPLES_SHARD).forEach(
  describeExampleApp
);
