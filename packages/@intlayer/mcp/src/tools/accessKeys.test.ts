import { afterEach, beforeEach, describe, expect, it, vi } from 'bun:test';
import { mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { McpServer } from '../server/server';
import { DEFAULT_ACCESS_KEY_GRANTS, loadAccessKeyTools } from './accessKeys';
import type { ToolResult } from './docs';
import { loadLoginTools, loadSessionTool } from './session';

const request = vi.fn<typeof fetch>();
const clientSecret = 'secret-value';
const accessKey = {
  name: 'My app',
  clientId: 'client-id',
  clientSecret,
  grants: DEFAULT_ACCESS_KEY_GRANTS,
};

let projectRoot: string;

/** Calls a tool of a local or hosted server, signed in with a session token. */
const callTool = async (
  name: string,
  input: Record<string, unknown>,
  isLocal = true
): Promise<ToolResult> => {
  const server = new McpServer({ name: 'test', version: '0.0.0' });
  loadAccessKeyTools(server, { isLocal });
  loadSessionTool(server);
  if (isLocal) loadLoginTools(server);

  const { result } = await server.handleMessage(
    {
      jsonrpc: '2.0',
      id: 1,
      method: 'tools/call',
      params: { name, arguments: input },
    },
    { accessToken: 'clisession_token' }
  );
  return result;
};

const respond = (data: unknown) =>
  request.mockResolvedValueOnce(Response.json({ success: true, data }));

beforeEach(async () => {
  vi.stubGlobal('fetch', request);
  projectRoot = await mkdtemp(join(tmpdir(), 'intlayer-mcp-'));
  await writeFile(join(projectRoot, 'package.json'), '{}');
  await writeFile(join(projectRoot, '.gitignore'), 'node_modules\n');
  await writeFile(
    join(projectRoot, 'intlayer.config.ts'),
    'const config = {};\n\nexport default config;\n'
  );
});

afterEach(async () => {
  vi.unstubAllGlobals();
  await rm(projectRoot, { recursive: true, force: true });
});

describe('intlayer-access-key-create', () => {
  it('publishes its input schema', async () => {
    const server = new McpServer({ name: 'test', version: '0.0.0' });
    loadAccessKeyTools(server, { isLocal: true });

    const { result } = await server.handleMessage({
      jsonrpc: '2.0',
      id: 1,
      method: 'tools/list',
    });
    const { inputSchema } = result.tools.find(
      ({ name }: { name: string }) => name === 'intlayer-access-key-create'
    );

    expect(inputSchema.required).toEqual(['name']);
    expect(inputSchema.properties.grants.type).toBe('array');
    expect(inputSchema.properties.expiresAt.type).toBe('string');
  });

  it('stores the credentials in the project without returning the secret', async () => {
    respond(accessKey);

    const result = await callTool('intlayer-access-key-create', {
      name: 'My app',
      projectRoot,
    });

    expect(result.isError).toBeUndefined();
    expect(result.content[0]?.text).toContain('client-id');
    expect(result.content[0]?.text).not.toContain(clientSecret);

    const [, options] = request.mock.lastCall!;
    expect(new Headers(options?.headers).get('Authorization')).toBe(
      'Bearer clisession_token'
    );
    expect(JSON.parse(String(options?.body))).toEqual({
      name: 'My app',
      grants: DEFAULT_ACCESS_KEY_GRANTS,
    });
    expect(await readFile(join(projectRoot, '.env'), 'utf8')).toBe(
      `INTLAYER_CLIENT_ID=client-id\nINTLAYER_CLIENT_SECRET=${clientSecret}\n`
    );
    expect(await readFile(join(projectRoot, '.gitignore'), 'utf8')).toContain(
      '.env'
    );
  });

  it('creates no key when the project already has credentials', async () => {
    const envFile = join(projectRoot, '.env');
    await writeFile(envFile, 'INTLAYER_CLIENT_ID=existing\n');

    const result = await callTool('intlayer-access-key-create', {
      name: 'My app',
      projectRoot,
    });

    expect(result.isError).toBe(true);
    expect(request).not.toHaveBeenCalled();
    expect(await readFile(envFile, 'utf8')).toBe(
      'INTLAYER_CLIENT_ID=existing\n'
    );
  });

  it('fills in the empty credentials of an environment file', async () => {
    const envFile = join(projectRoot, '.env');
    await writeFile(envFile, 'INTLAYER_CLIENT_ID=\nOTHER=value\n');
    respond(accessKey);

    const result = await callTool('intlayer-access-key-create', {
      name: 'My app',
      projectRoot,
    });

    expect(result.isError).toBeUndefined();
    expect(await readFile(envFile, 'utf8')).toBe(
      `INTLAYER_CLIENT_ID=client-id\nOTHER=value\nINTLAYER_CLIENT_SECRET=${clientSecret}\n`
    );
  });

  it('returns the secret on a hosted server, which writes no file', async () => {
    respond(accessKey);
    const created = await callTool(
      'intlayer-access-key-create',
      { name: 'My app' },
      false
    );
    expect(created.content[0]?.text).toContain(clientSecret);

    const refused = await callTool(
      'intlayer-access-key-create',
      { name: 'My app', projectRoot },
      false
    );
    expect(refused.isError).toBe(true);
    expect(request).toHaveBeenCalledTimes(1);
  });
});

describe('intlayer-session-get and intlayer-access-key-list', () => {
  const session = {
    user: { name: 'Ada', email: 'ada@example.org' },
    organization: { id: 'organization', name: 'Org' },
    environment: { id: 'staging', name: 'staging', isDefault: false },
    project: {
      id: 'project',
      name: 'Project',
      environments: [{ id: 'staging', name: 'staging', isDefault: false }],
      oAuth2Access: [accessKey],
    },
  };

  it('describes the session without its access keys', async () => {
    respond(session);
    const result = await callTool('intlayer-session-get', {});
    const text = result.content[0]!.text;

    expect(JSON.parse(text)).toMatchObject({
      user: { email: 'ada@example.org' },
      project: { id: 'project' },
      environment: { name: 'staging' },
    });
    expect(text).not.toContain('client-id');
  });

  it('lists the keys without their secret', async () => {
    respond(session);
    const text = (await callTool('intlayer-access-key-list', {})).content[0]!
      .text;

    expect(text).toContain('client-id');
    expect(text).not.toContain(clientSecret);
  });
});

describe('intlayer-login', () => {
  it('stores a session token once the backend accepts it', async () => {
    respond({ project: { id: 'project' } });

    const result = await callTool('intlayer-login', {
      projectRoot,
      sessionToken: 'clisession_mine',
    });

    expect(result.isError).toBeUndefined();
    expect(result.content[0]?.text).not.toContain('clisession_mine');

    const { getLocalSession } = await import('./localSession');
    expect(await getLocalSession()).toMatchObject({
      sessionToken: 'clisession_mine',
    });
  });

  it('refuses another kind of token without sending it', async () => {
    const result = await callTool('intlayer-login', {
      projectRoot,
      sessionToken: 'something-else',
    });

    expect(result.isError).toBe(true);
    expect(request).not.toHaveBeenCalled();
  });
});
