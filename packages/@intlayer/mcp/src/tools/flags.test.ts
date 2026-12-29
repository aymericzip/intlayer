import { afterEach, beforeEach, describe, expect, it, vi } from 'bun:test';
import type { McpRequestContext } from '../server/requestContext';
import { loadServer } from '../server/server';
import type { ToolResult } from './docs';

const server = loadServer({ isLocal: false });
const request = vi.fn<typeof fetch>();

const callTool = async (
  name: string,
  input: Record<string, unknown>,
  context: McpRequestContext = { accessToken: 'caller-token' }
): Promise<ToolResult> => {
  const { result } = await server.handleMessage(
    {
      jsonrpc: '2.0',
      id: 1,
      method: 'tools/call',
      params: { name, arguments: input },
    },
    context
  );
  return result;
};

const respond = (data: unknown) =>
  request.mockResolvedValueOnce(Response.json({ success: true, data }));

/** URL path, method and JSON body of the last request. */
const getLastRequest = () => {
  const [url, options] = request.mock.lastCall!;

  return {
    path: new URL(String(url)).pathname,
    method: options?.method,
    body: options?.body ? JSON.parse(String(options.body)) : undefined,
  };
};

const experiment = {
  name: 'CTA copy',
  flagKey: 'content.cta',
  arms: [
    { value: 'default', weight: 1, isControl: true },
    { value: 'urgent', weight: 1, isControl: false },
  ],
  allocation: 1,
  goals: [
    { key: 'signup', kind: 'event', metric: 'conversion', isPrimary: true },
  ],
  minimumDetectableEffect: 0.05,
};

beforeEach(() => {
  vi.stubGlobal('fetch', request);
});

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('flag and experiment tools', () => {
  it('publishes the fields and the behavior of each tool', async () => {
    const { result } = await server.handleMessage(
      { jsonrpc: '2.0', id: 1, method: 'tools/list' },
      { accessToken: 'clisession_token' }
    );
    const tools = (
      result.tools as {
        name: string;
        inputSchema: { properties: object; required?: string[] };
        annotations: { readOnlyHint: boolean };
      }[]
    ).filter(({ name }) => /^intlayer-(flag|experiment)-/.test(name));

    expect(
      Object.fromEntries(
        tools.map(({ name, annotations }) => [name, annotations.readOnlyHint])
      )
    ).toEqual({
      'intlayer-flag-list': true,
      'intlayer-flag-create-content': false,
      'intlayer-flag-set': false,
      'intlayer-flag-set-rules': false,
      'intlayer-experiment-list': true,
      'intlayer-experiment-results': true,
      'intlayer-experiment-preflight': true,
      'intlayer-experiment-create': false,
      'intlayer-experiment-update': false,
    });

    const create = tools.find(
      ({ name }) => name === 'intlayer-experiment-create'
    );

    expect(create?.inputSchema.required).toEqual(
      expect.arrayContaining(['name', 'flagKey', 'arms', 'goals'])
    );
    expect(create?.inputSchema.required).not.toContain('clientId');
  });

  it('creates a content flag, then a draft experiment on it', async () => {
    const target = { type: 'dictionary', name: 'cta' };

    respond({ key: 'content.cta' });
    await callTool('intlayer-flag-create-content', { target });
    expect(getLastRequest()).toEqual({
      path: '/api/flag/content',
      method: 'POST',
      body: { target },
    });

    respond({ key: 'cta-copy', status: 'draft' });
    const result = await callTool('intlayer-experiment-create', experiment);

    expect(getLastRequest()).toEqual({
      path: '/api/experiment',
      method: 'POST',
      body: experiment,
    });
    expect(JSON.parse(result.content[0]!.text)).toEqual({
      key: 'cta-copy',
      status: 'draft',
    });
  });

  it('sends the key in the path, never in the body', async () => {
    respond({ key: 'content.cta' });
    await callTool('intlayer-flag-set', {
      flagKey: 'content.cta',
      value: 'urgent',
    });
    expect(getLastRequest()).toEqual({
      path: '/api/flag/content.cta/value',
      method: 'PUT',
      body: { value: 'urgent' },
    });

    respond({ key: 'cta-copy' });
    await callTool('intlayer-experiment-update', {
      experimentKey: 'cta-copy',
      allocation: 0.5,
    });
    expect(getLastRequest()).toEqual({
      path: '/api/experiment/cta-copy',
      method: 'PUT',
      body: { allocation: 0.5 },
    });
  });

  it.each([
    ['intlayer-flag-set', { flagKey: 'not a key', value: true }],
    ['intlayer-flag-create-content', { target: { type: 'page', name: 'a' } }],
    ['intlayer-experiment-create', { ...experiment, arms: undefined }],
    ['intlayer-experiment-create', { ...experiment, status: 'running' }],
  ])(
    'rejects invalid arguments of %s before any request',
    async (name, input) => {
      expect((await callTool(name, input)).isError).toBe(true);
      expect(request).not.toHaveBeenCalled();
    }
  );

  it('refuses an unauthenticated hosted call', async () => {
    const result = await callTool('intlayer-flag-list', {}, {});

    expect(result.isError).toBe(true);
    expect(request).not.toHaveBeenCalled();
  });
});
