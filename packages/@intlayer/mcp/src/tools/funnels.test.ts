import { beforeEach, describe, expect, it, vi } from 'bun:test';

const { analyticsAPI } = vi.hoisted(() => ({
  analyticsAPI: {
    getFunnels: vi.fn(),
    getFunnelTargets: vi.fn(),
    runFunnelReport: vi.fn(),
    addFunnel: vi.fn(),
    updateFunnel: vi.fn(),
    deleteFunnel: vi.fn(),
  },
}));

vi.mock('./apiAuth', () => ({
  getAuthenticatedAPI: async () => ({ analytics: analyticsAPI }),
}));

import { McpServer } from '../server/server';
import { loadFunnelTools } from './funnels';

const FUNNEL_ID = '6b3586c81a1210b6506d7914';
const funnel = {
  name: 'Sign-up',
  steps: [
    { id: 'step-1', targets: [{ type: 'page', value: '/auth/register' }] },
    { id: 'step-2', targets: [{ type: 'goal', value: 'signup' }] },
  ],
};

const createServer = (): McpServer => {
  const server = new McpServer({ name: 'test', version: '0.0.0' });
  loadFunnelTools(server);
  return server;
};

const callTool = async (name: string, input: Record<string, unknown>) =>
  (
    await createServer().handleMessage({
      jsonrpc: '2.0',
      id: 1,
      method: 'tools/call',
      params: { name, arguments: input },
    })
  ).result as { content: { text: string }[]; isError?: boolean };

beforeEach(() => {
  for (const method of Object.values(analyticsAPI)) {
    method.mockReset();
    method.mockResolvedValue({ data: { ok: true } });
  }
});

describe('loadFunnelTools', () => {
  it('publishes the input schema of the steps', async () => {
    const { result } = await createServer().handleMessage({
      jsonrpc: '2.0',
      id: 1,
      method: 'tools/list',
    });
    const createTool = result.tools.find(
      ({ name }: { name: string }) => name === 'intlayer-funnel-create'
    );

    expect(createTool.inputSchema.required).toEqual(['name', 'steps']);
    expect(createTool.annotations.readOnlyHint).toBe(false);
  });

  it('creates a funnel without the credentials in its body', async () => {
    const result = await callTool('intlayer-funnel-create', {
      ...funnel,
      clientId: 'id',
      clientSecret: 'secret',
    });

    expect(result.isError).toBeUndefined();
    expect(analyticsAPI.addFunnel).toHaveBeenCalledWith(funnel);
  });

  it('refuses a funnel without steps before any request', async () => {
    const result = await callTool('intlayer-funnel-create', {
      name: 'Empty',
      steps: [],
    });

    expect(result.isError).toBe(true);
    expect(analyticsAPI.addFunnel).not.toHaveBeenCalled();
  });

  it('updates and deletes the funnel of the id', async () => {
    await callTool('intlayer-funnel-update', {
      ...funnel,
      funnelId: FUNNEL_ID,
    });
    await callTool('intlayer-funnel-delete', { funnelId: FUNNEL_ID });

    expect(analyticsAPI.updateFunnel).toHaveBeenCalledWith(FUNNEL_ID, funnel);
    expect(analyticsAPI.deleteFunnel).toHaveBeenCalledWith(FUNNEL_ID);
  });

  it('reads the targets of the last 30 days by default', async () => {
    await callTool('intlayer-funnel-targets', {});

    expect(analyticsAPI.getFunnelTargets).toHaveBeenCalledWith('30d');
  });
});
