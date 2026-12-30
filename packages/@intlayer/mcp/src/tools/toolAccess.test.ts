import { afterEach, beforeEach, describe, expect, it, vi } from 'bun:test';
import { auth } from '@intlayer/config/built';
import { loadServer, McpServer } from '../server/server';
import { loadAdminTools } from './admin';
import {
  type APIToolsOptions,
  clearAccessTokenCache,
  type LocalSession,
} from './apiAuth';
import {
  getToolAccess,
  requireToolAccess,
  type ToolAccess,
} from './toolAccess';

const request = vi.fn<typeof fetch>();
const userId = '0123456789abcdef01234567';

const listToolNames = async (
  server: McpServer,
  context?: Parameters<McpServer['handleMessage']>[1]
): Promise<string[]> => {
  const { result } = await server.handleMessage(
    { id: 1, method: 'tools/list' },
    context
  );
  return result.tools.map(({ name }: { name: string }) => name);
};

/** Options of a server signed in with a session token. */
const signedInWith = (sessionToken: string): APIToolsOptions => ({
  getLocalSession: async () => ({ sessionToken }) as LocalSession,
});

const respond = (data: unknown) =>
  request.mockResolvedValueOnce(Response.json({ success: true, data }));

beforeEach(() => {
  vi.stubGlobal('fetch', request);
});

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('hosted server', () => {
  it('only lists the documentation tools without credentials', async () => {
    const toolNames = await listToolNames(loadServer({ isLocal: false }));

    expect(toolNames).toContain('get-doc');
    expect(toolNames.filter((name) => name.startsWith('intlayer-'))).toEqual(
      []
    );
  });

  it('lists the Studio tools with a token, never the admin ones', async () => {
    const toolNames = await listToolNames(loadServer({ isLocal: false }), {
      accessToken: 'clisession_token',
    });

    expect(toolNames).toContain('intlayer-dictionaries-list');
    expect(toolNames.some((name) => name.startsWith('intlayer-admin-'))).toBe(
      false
    );
  });
});

describe('getToolAccess', () => {
  it('gives no access when signed out', async () => {
    expect(await getToolAccess({})).toEqual([]);
  });

  it('checks the role of a session once', async () => {
    const options = signedInWith('clisession_admin');
    respond({ project: {}, user: { role: 'admin' } });

    expect(await getToolAccess(options)).toEqual(['studio', 'admin']);
    expect(await getToolAccess(options)).toEqual(['studio', 'admin']);
    expect(request).toHaveBeenCalledTimes(1);
  });

  it('does not give admin access to a user, nor when the role is unknown', async () => {
    respond({ project: {}, user: { role: 'user' } });
    expect(await getToolAccess(signedInWith('clisession_user'))).toEqual([
      'studio',
    ]);

    request.mockRejectedValueOnce(new Error('offline'));
    expect(await getToolAccess(signedInWith('clisession_offline'))).toEqual([
      'studio',
    ]);
  });
});

describe('getToolAccess with an access key', () => {
  const initialClientId = auth.clientId;

  afterEach(() => {
    auth.clientId = initialClientId;
    vi.unstubAllEnvs();
  });

  const getKeyAccess = async (clientId: string, permissions: string[]) => {
    auth.clientId = clientId;
    vi.stubEnv('INTLAYER_CLIENT_SECRET', 'secret');
    clearAccessTokenCache();
    respond({ accessToken: 'token' });
    respond({ project: {}, user: { role: 'admin' }, permissions });

    return await getToolAccess({ allowEnvironmentCredentials: true });
  };

  it('needs the user:admin grant for the admin tools', async () => {
    expect(await getKeyAccess('granted', ['user:admin'])).toEqual([
      'studio',
      'admin',
    ]);
    expect(await getKeyAccess('project', ['dictionary:write'])).toEqual([
      'studio',
    ]);
  });
});

describe('refreshTools', () => {
  it('notifies the client only when its tools changed', async () => {
    let access: ToolAccess[] = [];
    const notify = vi.fn();
    const server = new McpServer(
      { name: 'test', version: '0.0.0' },
      async () => access
    );
    const handler = async () => ({ content: [] });
    server.setNotifier(notify);
    server.registerTool('public', {}, handler);
    requireToolAccess(server, 'studio').registerTool('push', {}, handler);

    expect(await listToolNames(server)).toEqual(['public']);
    await server.refreshTools();
    expect(notify).not.toHaveBeenCalled();

    access = ['studio'];
    await server.refreshTools();
    await server.refreshTools();
    expect(notify).toHaveBeenCalledTimes(1);
    expect(notify).toHaveBeenCalledWith({
      jsonrpc: '2.0',
      method: 'notifications/tools/list_changed',
    });
    expect(await listToolNames(server)).toEqual(['public', 'push']);
  });
});

describe('admin tools', () => {
  const callAdminTool = async (name: string, input: object) => {
    const server = new McpServer({ name: 'test', version: '0.0.0' });
    loadAdminTools(server, signedInWith('clisession_admin'));

    const { result } = await server.handleMessage({
      id: 1,
      method: 'tools/call',
      params: { name, arguments: input },
    });
    return result;
  };

  it('sends the confirmation of a deletion', async () => {
    respond({ deletedOrganizationIds: [] });

    const confirmation = {
      email: 'probe@example.org',
      reason: 'Probe account',
      organizationIds: [],
    };
    const result = await callAdminTool('intlayer-admin-user-delete', {
      userId,
      ...confirmation,
    });

    expect(result.isError).toBeUndefined();
    const [url, options] = request.mock.lastCall!;
    expect(String(url)).toEndWith(`/api/user/${userId}/delete-account`);
    expect(JSON.parse(String(options?.body))).toEqual(confirmation);
  });

  it('refuses a deletion without confirmation before any request', async () => {
    const result = await callAdminTool('intlayer-admin-user-delete', {
      userId,
    });

    expect(result.isError).toBe(true);
    expect(request).not.toHaveBeenCalled();
  });
});
