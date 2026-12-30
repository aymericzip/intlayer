import { afterEach, beforeEach, describe, expect, it, vi } from 'bun:test';
import type { McpRequestContext } from '../server/requestContext';
import { loadServer } from '../server/server';
import { clearAccessTokenCache } from './apiAuth';
import type { ToolResult } from './docs';

const server = loadServer({ isLocal: false });
const request = vi.fn<typeof fetch>();
/** Project opened by each bearer token, whatever the headers ask. */
let openedProjects: Record<string, string>;

const session: McpRequestContext = { accessToken: 'clisession_token' };
const accessKeys: McpRequestContext = {
  accessKeys: [
    { clientId: 'key-1', clientSecret: 'secret' },
    { clientId: 'key-2', clientSecret: 'secret' },
  ],
};

const callTool = async (
  name: string,
  input: Record<string, unknown>,
  context: McpRequestContext
): Promise<ToolResult> => {
  const { result } = await server.handleMessage(
    { id: 1, method: 'tools/call', params: { name, arguments: input } },
    context
  );
  return result;
};

/** Headers of the requests listing the feature flags. */
const getFlagRequests = (): Headers[] =>
  request.mock.calls
    .filter(([url]) => String(url).includes('/api/flag'))
    .map(([, options]) => new Headers(options?.headers));

beforeEach(() => {
  clearAccessTokenCache();
  openedProjects = {};
  request.mockReset();
  request.mockImplementation((async (url, options) => {
    const headers = new Headers(options?.headers);
    const token = headers.get('authorization')?.replace('Bearer ', '') ?? '';

    if (String(url).endsWith('/oauth2/token')) {
      const clientId = /key-\d/.exec(String(options?.body))?.[0];
      return Response.json({ data: { accessToken: `token-${clientId}` } });
    }

    if (String(url).endsWith('/cli-session/me')) {
      const id = openedProjects[token] ?? headers.get('x-intlayer-project-id');
      return Response.json({ data: { project: { id, name: id } } });
    }

    return Response.json({ data: [] });
  }) as typeof fetch);
  vi.stubGlobal('fetch', request);
});

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('project of a tool call', () => {
  it('aims one session at several projects at once', async () => {
    const results = await Promise.all(
      ['project-1', 'project-2'].map((projectId) =>
        callTool('intlayer-flag-list', { projectId }, session)
      )
    );

    expect(results.some(({ isError }) => isError)).toBe(false);
    expect(
      getFlagRequests()
        .map((headers) => headers.get('x-intlayer-project-id'))
        .sort()
    ).toEqual(['project-1', 'project-2']);
  });

  it('uses the selected project without a target', async () => {
    await callTool('intlayer-flag-list', {}, session);

    expect(request).toHaveBeenCalledTimes(1);
    expect(getFlagRequests()[0]?.has('x-intlayer-project-id')).toBe(false);
  });

  it('stops when the backend opened another project', async () => {
    openedProjects = { clisession_token: 'selected' };
    const result = await callTool(
      'intlayer-flag-list',
      { projectId: 'project-1' },
      session
    );

    expect(result.isError).toBe(true);
    expect(getFlagRequests()).toEqual([]);
  });

  it('picks the access key of the project', async () => {
    openedProjects = {
      'token-key-1': 'project-1',
      'token-key-2': 'project-2',
    };
    await callTool(
      'intlayer-flag-list',
      { projectId: 'project-2' },
      accessKeys
    );
    await callTool('intlayer-flag-list', { clientId: 'key-2' }, accessKeys);
    await callTool('intlayer-flag-list', {}, accessKeys);

    expect(
      getFlagRequests().map((headers) => headers.get('authorization'))
    ).toEqual([
      'Bearer token-key-2',
      'Bearer token-key-2',
      'Bearer token-key-1',
    ]);
  });

  it('refuses a project no access key opens', async () => {
    openedProjects = {
      'token-key-1': 'project-1',
      'token-key-2': 'project-2',
    };
    const result = await callTool(
      'intlayer-flag-list',
      { projectId: 'project-3' },
      accessKeys
    );

    expect(result.isError).toBe(true);
    expect(result.content[0]?.text).toContain('No configured access key');
    expect(getFlagRequests()).toEqual([]);
  });

  it('lists the projects of the access keys', async () => {
    openedProjects = {
      'token-key-1': 'project-1',
      'token-key-2': 'project-2',
    };
    const result = await callTool('intlayer-session-get', {}, accessKeys);

    expect(result.content[0]?.text).toContain('project-1');
    expect(result.content[0]?.text).toContain('project-2');
  });
});
