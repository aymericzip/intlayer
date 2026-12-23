import { afterAll, beforeAll, describe, expect, it } from 'bun:test';
import { type ChildProcess, spawn } from 'node:child_process';
import { mkdir, mkdtemp, realpath, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import {
  type CompletionItem,
  createProtocolConnection,
  type Hover,
  type Location,
  type ProtocolConnection,
  type PublishDiagnosticsParams,
  StreamMessageReader,
  StreamMessageWriter,
} from 'vscode-languageserver/node';

const PAGE_TEXT = `import { useIntlayer } from 'react-intlayer';
export const Page = () => {
  const content = useIntlayer('home');
  return <p>{content.title}</p>;
};
`;

const CONTENT_TEXT = `export default { key: 'home', content: { title: 'Welcome', unread: 'x' } };\n`;

/** Longer than the diagnostics debounce of the server. */
const DIAGNOSTICS_SETTLE_MS = 600;

const wait = (duration: number) =>
  new Promise<void>((resolve) => setTimeout(resolve, duration));

describe('language server', () => {
  let projectDirectory = '';
  let server: ChildProcess;
  let client: ProtocolConnection;
  const publishedDiagnostics: PublishDiagnosticsParams[] = [];

  const toUri = (fileName: string): string =>
    pathToFileURL(join(projectDirectory, 'src', fileName)).href;

  const openDocument = (fileName: string, text: string) =>
    client.sendNotification('textDocument/didOpen', {
      textDocument: {
        uri: toUri(fileName),
        languageId: 'typescriptreact',
        version: 1,
        text,
      },
    });

  const changeDocument = (fileName: string, version: number, text: string) =>
    client.sendNotification('textDocument/didChange', {
      textDocument: { uri: toUri(fileName), version },
      contentChanges: [{ text }],
    });

  /** Send a positional request at the first `needle` of `text`. */
  const requestAt = <TResult>(
    method: string,
    fileName: string,
    text: string,
    needle: string
  ): Promise<TResult | null> => {
    const linesBefore = text.slice(0, text.indexOf(needle)).split('\n');

    return client.sendRequest(`textDocument/${method}`, {
      textDocument: { uri: toUri(fileName) },
      position: {
        line: linesBefore.length - 1,
        character: linesBefore.at(-1)?.length ?? 0,
      },
      context: { includeDeclaration: true },
    });
  };

  const getDiagnostics = (fileName: string): PublishDiagnosticsParams[] =>
    publishedDiagnostics.filter(({ uri }) => uri === toUri(fileName));

  beforeAll(async () => {
    projectDirectory = await realpath(
      await mkdtemp(join(tmpdir(), 'intlayer-lsp-server-'))
    );
    const dictionariesDirectory = join(
      projectDirectory,
      '.intlayer/unmerged_dictionary'
    );

    await mkdir(join(projectDirectory, 'src'), { recursive: true });
    await mkdir(dictionariesDirectory, { recursive: true });

    await Promise.all([
      writeFile(join(projectDirectory, 'package.json'), '{"name":"fixture"}'),
      writeFile(
        join(projectDirectory, 'intlayer.config.mjs'),
        'export default {};'
      ),
      writeFile(join(projectDirectory, 'src/Page.tsx'), PAGE_TEXT),
      writeFile(join(projectDirectory, 'src/home.content.ts'), CONTENT_TEXT),
      // The same key declared by two files
      writeFile(
        join(dictionariesDirectory, 'home.json'),
        JSON.stringify([
          {
            key: 'home',
            filePath: 'src/home.content.ts',
            content: { title: 'Welcome', unread: 'x' },
          },
          {
            key: 'home',
            filePath: 'src/homeExtra.content.ts',
            content: { title: 'Welcome', extra: 'More' },
          },
        ])
      ),
    ]);

    server = spawn(
      process.execPath,
      [join(import.meta.dir, 'index.ts'), '--stdio'],
      { stdio: ['pipe', 'pipe', 'ignore'] }
    );

    if (!server.stdout || !server.stdin) throw new Error('No server streams');

    client = createProtocolConnection(
      new StreamMessageReader(server.stdout),
      new StreamMessageWriter(server.stdin)
    );
    client.onNotification(
      'textDocument/publishDiagnostics',
      (parameters: PublishDiagnosticsParams) =>
        void publishedDiagnostics.push(parameters)
    );
    client.listen();

    await client.sendRequest('initialize', {
      processId: null,
      rootUri: pathToFileURL(projectDirectory).href,
      rootPath: projectDirectory,
      capabilities: {},
    });
    await client.sendNotification('initialized', {});
    await openDocument('Page.tsx', PAGE_TEXT);
    await openDocument('home.content.ts', CONTENT_TEXT);
  });

  afterAll(async () => {
    client.dispose();
    server.kill();
    await rm(projectDirectory, { recursive: true, force: true });
  });

  it('answers hover and definition on a field', async () => {
    const hover = await requestAt<Hover>(
      'hover',
      'Page.tsx',
      PAGE_TEXT,
      'title'
    );
    const definition = await requestAt<Location[]>(
      'definition',
      'Page.tsx',
      PAGE_TEXT,
      'title'
    );

    expect(JSON.stringify(hover?.contents)).toContain('Welcome');
    expect(definition).toEqual([
      {
        uri: toUri('home.content.ts'),
        range: {
          start: { line: 0, character: CONTENT_TEXT.indexOf('title') },
          end: { line: 0, character: CONTENT_TEXT.indexOf('title') + 5 },
        },
      },
    ]);
  });

  it('publishes diagnostics once when a document opens', async () => {
    await wait(DIAGNOSTICS_SETTLE_MS);

    expect(getDiagnostics('Page.tsx')).toHaveLength(1);
    expect(
      getDiagnostics('home.content.ts').map(({ diagnostics }) =>
        diagnostics.map(({ message }) => message)
      )
    ).toEqual([['Field "unread" is not used in the project']]);
  });

  it('finds the usages written in an unsaved buffer', async () => {
    await changeDocument(
      'Page.tsx',
      2,
      PAGE_TEXT.replace('content.title', 'content.unread')
    );

    const references = await requestAt<Location[]>(
      'references',
      'home.content.ts',
      CONTENT_TEXT,
      'unread'
    );

    expect(references?.map(({ uri }) => uri)).toEqual([toUri('Page.tsx')]);
  });

  it('completes the fields of every file declaring the key', async () => {
    const text = PAGE_TEXT.replace('{content.title}', '{content.}');

    await changeDocument('Page.tsx', 3, text);

    const items = await requestAt<CompletionItem[]>(
      'completion',
      'Page.tsx',
      text,
      '}</p>'
    );

    expect(items?.map(({ label }) => label)).toEqual([
      'title',
      'unread',
      'extra',
    ]);
  });

  it('keeps the diagnostics while the text does not parse', async () => {
    await changeDocument(
      'Page.tsx',
      4,
      PAGE_TEXT.replace(`'home'`, `'missing'`)
    );
    await wait(DIAGNOSTICS_SETTLE_MS);

    const published = getDiagnostics('Page.tsx');

    expect(published.at(-1)?.diagnostics[0]?.message).toContain('"missing"');

    await changeDocument('Page.tsx', 5, `${PAGE_TEXT}const broken = {`);
    await wait(DIAGNOSTICS_SETTLE_MS);

    expect(getDiagnostics('Page.tsx')).toHaveLength(published.length);
  });

  it('survives a built dictionary read while it is being written', async () => {
    const dictionaryPath = join(
      projectDirectory,
      '.intlayer/unmerged_dictionary/partial.json'
    );

    await writeFile(dictionaryPath, '[{ "key": "partial", "cont');
    await client.sendNotification('workspace/didChangeWatchedFiles', {
      changes: [{ uri: pathToFileURL(dictionaryPath).href, type: 1 }],
    });
    await changeDocument('Page.tsx', 6, PAGE_TEXT);
    await wait(DIAGNOSTICS_SETTLE_MS);

    const hover = await requestAt<Hover>(
      'hover',
      'Page.tsx',
      PAGE_TEXT,
      'title'
    );

    expect(server.exitCode).toBeNull();
    expect(JSON.stringify(hover?.contents)).toContain('Welcome');
  });
});
