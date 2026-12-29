#!/usr/bin/env node

import * as readline from 'node:readline';
import { loadServer, type McpServer, type McpTransport } from './server';

/**
 * Reserves stdout for the protocol: the CLI commands behind the tools log to
 * it, which would corrupt the JSON-RPC stream. Their logs go to stderr.
 *
 * @returns Writes to the real stdout.
 */
const reserveStdout = (): ((text: string) => void) => {
  const writeToClient = process.stdout.write.bind(process.stdout);

  process.stdout.write = process.stderr.write.bind(process.stderr);
  // Bun's console does not go through `process.stdout`
  console.log = console.error;
  console.info = console.error;
  console.debug = console.error;

  return writeToClient;
};

class StdioTransport implements McpTransport {
  async start(server: McpServer): Promise<void> {
    const writeToClient = reserveStdout();
    const rl = readline.createInterface({
      input: process.stdin,
      terminal: false,
    });

    const send = (message: any) => {
      writeToClient(`${JSON.stringify(message)}\n`);
    };

    server.setNotifier(send);

    rl.on('line', async (line) => {
      const trimmed = line.trim();
      if (!trimmed) return;
      try {
        const message = JSON.parse(trimmed);
        const response = await server.handleMessage(message);
        if (response !== null && response !== undefined) {
          send(response);
        }
        // Signing in or out changes the tools worth listing
        if (message.method === 'tools/call') {
          server.refreshTools().catch(console.error);
        }
      } catch {
        send({
          jsonrpc: '2.0',
          id: null,
          error: { code: -32700, message: 'Parse error' },
        });
      }
    });

    console.error('Intlayer MCP Server running on stdio');

    await new Promise<void>((resolve) => {
      rl.on('close', resolve);
    });
  }
}

const server = loadServer({ isLocal: true });

const main = async () => {
  const transport = new StdioTransport();
  await server.connect(transport);
};

main().catch((error) => {
  console.error('Fatal error in main():', error);
  process.exit(1);
});
