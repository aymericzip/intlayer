import { createRequire } from 'node:module';
import { z } from 'zod/mini';
import { loadAccessKeyTools } from '../tools/accessKeys';
import { loadAnalyticsTools } from '../tools/analytics';
import { loadAPITools } from '../tools/api';
import type { APIToolsOptions } from '../tools/apiAuth';
import { loadCLITools } from '../tools/cli';
import { loadDatabaseTools } from '../tools/database';
import { loadDocsTools } from '../tools/docs';
import { loadExperimentTools } from '../tools/experiments';
import { loadFlagTools } from '../tools/flags';
import { loadInstallLSPTool } from '../tools/installLSP';
import { loadInstallSkillsTool } from '../tools/installSkills';
import { getLocalSession } from '../tools/localSession';
import { loadLoginTools, loadSessionTool } from '../tools/session';
import { type McpRequestContext, mcpRequestContext } from './requestContext';

const packageJson: { version: string } = createRequire(import.meta.url)(
  '@intlayer/mcp/package.json'
);

type ToolResult = {
  content: { type: string; text: string }[];
  isError?: boolean;
};

type StoredTool = {
  name: string;
  description?: string;
  annotations?: Record<string, any>;
  inputSchema: Record<string, any>;
  /** Checks the arguments of a call, which the client is free to ignore. */
  argumentsSchema: z.ZodMiniType;
  handler: (params: any) => Promise<ToolResult>;
};

export interface McpTransport {
  start(server: McpServer): Promise<void>;
}

export class McpServer {
  private readonly _tools = new Map<string, StoredTool>();
  private readonly _info: { name: string; version: string };

  constructor(info: { name: string; version: string }) {
    this._info = info;
  }

  registerTool(
    name: string,
    config: {
      title?: string;
      description?: string;
      inputSchema?: Record<string, any>;
      annotations?: Record<string, any>;
    },
    handler: (params: any) => Promise<ToolResult>
  ): void {
    const shape = config.inputSchema ?? {};
    let inputSchema: Record<string, any>;
    try {
      inputSchema = z.toJSONSchema(z.object(shape)) as Record<string, any>;
    } catch {
      inputSchema = { type: 'object', properties: {} };
    }
    this._tools.set(name, {
      name,
      description: config.description,
      annotations: config.annotations,
      inputSchema,
      // Loose: a tool refusing unknown arguments reports them itself
      argumentsSchema: z.looseObject(shape),
      handler,
    });
  }

  /**
   * Handles one JSON-RPC message.
   *
   * @param message - The JSON-RPC message.
   * @param context - Authentication of the transport request, visible to tool
   *   handlers through {@link mcpRequestContext}.
   */
  async handleMessage(
    message: any,
    context: McpRequestContext = {}
  ): Promise<any> {
    const { id, method, params } = message;
    const isNotification = id === undefined;

    switch (method) {
      case 'initialize':
        return {
          jsonrpc: '2.0',
          id,
          result: {
            protocolVersion: '2024-11-05',
            capabilities: { tools: {} },
            serverInfo: this._info,
          },
        };

      case 'tools/list':
        return {
          jsonrpc: '2.0',
          id,
          result: {
            tools: Array.from(this._tools.values()).map((t) => ({
              name: t.name,
              description: t.description,
              inputSchema: t.inputSchema,
              ...(t.annotations && { annotations: t.annotations }),
            })),
          },
        };

      case 'tools/call': {
        const { name, arguments: args } = params ?? {};
        const tool = this._tools.get(name);
        if (!tool) {
          if (isNotification) return null;
          return {
            jsonrpc: '2.0',
            id,
            error: { code: -32601, message: `Tool not found: ${name}` },
          };
        }
        const { error: argumentsError } = tool.argumentsSchema.safeParse(
          args ?? {}
        );
        if (argumentsError) {
          if (isNotification) return null;
          return {
            jsonrpc: '2.0',
            id,
            result: {
              content: [
                {
                  type: 'text',
                  text: `Invalid arguments for ${name}: ${z.prettifyError(argumentsError)}`,
                },
              ],
              isError: true,
            } satisfies ToolResult,
          };
        }
        try {
          const result = await mcpRequestContext.run(context, () =>
            tool.handler(args ?? {})
          );
          if (isNotification) return null;
          return { jsonrpc: '2.0', id, result };
        } catch (error) {
          if (isNotification) return null;
          return {
            jsonrpc: '2.0',
            id,
            error: {
              code: -32000,
              message: error instanceof Error ? error.message : String(error),
            },
          };
        }
      }

      case 'ping':
        if (isNotification) return null;
        return { jsonrpc: '2.0', id, result: {} };

      default:
        if (isNotification) return null;
        return {
          jsonrpc: '2.0',
          id,
          error: { code: -32601, message: `Method not found: ${method}` },
        };
    }
  }

  async connect(transport: McpTransport): Promise<void> {
    await transport.start(this);
  }
}

type LoadServer = (options: { isLocal: boolean }) => McpServer;

export const loadServer: LoadServer = ({ isLocal }) => {
  const server = new McpServer({
    name: 'intlayer',
    version: packageJson.version,
  });

  if (isLocal) {
    try {
      loadLoginTools(server);
      loadCLITools(server);
      loadInstallSkillsTool(server);
      loadInstallLSPTool(server);
    } catch (error) {
      console.error('Error loading CLI tools:', error);
    }
  }

  try {
    loadDocsTools(server);
  } catch (error) {
    console.error('Error loading docs tools:', error);
  }

  // The user session and env credentials are only a fallback for a local server: a hosted
  // one must authenticate every caller from its own request headers.
  const apiToolsOptions: APIToolsOptions = {
    allowEnvironmentCredentials: isLocal,
    getLocalSession: isLocal ? getLocalSession : undefined,
  };

  try {
    loadSessionTool(server, apiToolsOptions);
    loadAccessKeyTools(server, { ...apiToolsOptions, isLocal });
  } catch (error) {
    console.error('Error loading session and access key tools:', error);
  }

  try {
    loadAPITools(server, apiToolsOptions);
  } catch (error) {
    console.error('Error loading API tools:', error);
  }

  try {
    loadAnalyticsTools(server, apiToolsOptions);
  } catch (error) {
    console.error('Error loading analytics tools:', error);
  }

  try {
    loadDatabaseTools(server, apiToolsOptions);
  } catch (error) {
    console.error('Error loading database tools:', error);
  }

  try {
    loadFlagTools(server, apiToolsOptions);
    loadExperimentTools(server, apiToolsOptions);
  } catch (error) {
    console.error('Error loading flag and experiment tools:', error);
  }

  return server;
};
