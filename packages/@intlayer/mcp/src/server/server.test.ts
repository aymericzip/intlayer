import { describe, expect, it, vi } from 'bun:test';
import { z } from 'zod/mini';
import { loadServer, McpServer } from './server';

const callTool = (server: McpServer, name: string, parameters: unknown) =>
  server.handleMessage({
    id: 1,
    method: 'tools/call',
    params: { name, arguments: parameters },
  });

describe('McpServer', () => {
  it('refuses arguments that do not match the schema of the tool', async () => {
    const handler = vi.fn(async () => ({
      content: [{ type: 'text', text: 'deleted' }],
    }));
    const server = new McpServer({ name: 'test', version: '1.0.0' });
    server.registerTool(
      'delete',
      { inputSchema: { dictionaryId: z.string() } },
      handler
    );

    const { result } = await callTool(server, 'delete', { dictionaryId: 12 });

    expect(result.isError).toBe(true);
    expect(result.content[0].text).toContain('dictionaryId');
    expect((await callTool(server, 'delete', undefined)).result.isError).toBe(
      true
    );
    expect(handler).not.toHaveBeenCalled();

    await callTool(server, 'delete', { dictionaryId: 'id', extra: true });
    expect(handler).toHaveBeenCalledWith({ dictionaryId: 'id', extra: true });
  });

  it('describes the arguments of every hosted tool', async () => {
    const { result } = await loadServer({ isLocal: false }).handleMessage(
      { id: 1, method: 'tools/list' },
      { accessToken: 'clisession_token' }
    );
    const [deleteTool] = result.tools.filter(
      ({ name }: { name: string }) => name === 'intlayer-dictionary-delete'
    );

    expect(deleteTool.inputSchema.required).toEqual(['dictionaryId']);
  });
});
