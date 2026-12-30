import { createRequire } from 'node:module';
import { z } from 'zod/mini';
import { loadAccessKeyTools } from '../tools/accessKeys';
import { loadAdminTools } from '../tools/admin';
import { loadAnalyticsTools } from '../tools/analytics';
import { loadAPITools } from '../tools/api';
import type { APIToolsOptions } from '../tools/apiAuth';
import { loadCLITools } from '../tools/cli';
import { loadDatabaseTools } from '../tools/database';
import { loadDocsTools } from '../tools/docs';
import { loadExperimentTools } from '../tools/experiments';
import { loadFlagTools } from '../tools/flags';
import { loadFunnelTools } from '../tools/funnels';
import { loadInstallLSPTool } from '../tools/installLSP';
import { loadInstallSkillsTool } from '../tools/installSkills';
import { getLocalSession } from '../tools/localSession';
import { loadLoginTools, loadSessionTool } from '../tools/session';
import {
  getToolAccess,
  requireToolAccess,
  type ToolAccess,
} from '../tools/toolAccess';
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
  /** Access needed to be listed; none for the tools anyone can use. */
  access?: ToolAccess;
  inputSchema: Record<string, any>;
  /** Checks the arguments of a call, which the client is free to ignore. */
  argumentsSchema: z.ZodMiniType;
  handler: (params: any) => Promise<ToolResult>;
};

type JsonRpcNotification = { jsonrpc: '2.0'; method: string };

const getToolNames = (tools: StoredTool[]): string =>
  tools.map(({ name }) => name).join();

export interface McpTransport {
  start(server: McpServer): Promise<void>;
}

export class McpServer {
  private readonly _tools = new Map<string, StoredTool>();
  private readonly _info: { name: string; version: string };
  private readonly _getAccess?: () => Promise<ToolAccess[]>;
  /** Sends a notification to the client, on a transport able to push one. */
  private _notify?: (notification: JsonRpcNotification) => void;
  /** Names of the tools the client last received. */
  private _listedToolNames?: string;

  /**
   * @param info - Name and version of the server.
   * @param getAccess - Access of the caller. Every tool is listed without it.
   */
  constructor(
    info: { name: string; version: string },
    getAccess?: () => Promise<ToolAccess[]>
  ) {
    this._info = info;
    this._getAccess = getAccess;
  }

  /**
   * Lets the server notify its client. Only for a transport with a single
   * client: the state of the list is kept on the server.
   */
  setNotifier(notify: (notification: JsonRpcNotification) => void): void {
    this._notify = notify;
  }

  /** Tools the caller can use, the others only costing context. */
  private async getListedTools(): Promise<StoredTool[]> {
    const tools = Array.from(this._tools.values());

    if (!this._getAccess) return tools;

    const callerAccess = await this._getAccess();

    return tools.filter(
      ({ access }) => !access || callerAccess.includes(access)
    );
  }

  /** Tells the client to list the tools again when they changed. */
  async refreshTools(): Promise<void> {
    if (!this._notify || this._listedToolNames === undefined) return;

    const toolNames = getToolNames(await this.getListedTools());

    if (toolNames === this._listedToolNames) return;

    this._listedToolNames = toolNames;
    this._notify({
      jsonrpc: '2.0',
      method: 'notifications/tools/list_changed',
    });
  }

  registerTool(
    name: string,
    config: {
      title?: string;
      description?: string;
      inputSchema?: Record<string, any>;
      annotations?: Record<string, any>;
      access?: ToolAccess;
    },
    handler: (params: any) => Promise<ToolResult>
  ): void {
    const shape = config.inputSchema ?? {};
    let inputSchema: Record<string, any>;
    try {
      // What the caller sends: a field parsed to another type (ex: a date) has
      // no output schema, and would empty the one of the whole tool
      inputSchema = z.toJSONSchema(z.object(shape), {
        io: 'input',
        unrepresentable: 'any',
      }) as Record<string, any>;
    } catch {
      inputSchema = { type: 'object', properties: {} };
    }
    this._tools.set(name, {
      name,
      description: config.description,
      annotations: config.annotations,
      access: config.access,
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
            capabilities: {
              tools: this._notify ? { listChanged: true } : {},
            },
            serverInfo: this._info,
          },
        };

      case 'tools/list': {
        const listedTools = await mcpRequestContext.run(context, () =>
          this.getListedTools()
        );
        this._listedToolNames = getToolNames(listedTools);

        return {
          jsonrpc: '2.0',
          id,
          result: {
            tools: listedTools.map((t) => ({
              name: t.name,
              description: t.description,
              inputSchema: t.inputSchema,
              ...(t.annotations && { annotations: t.annotations }),
            })),
          },
        };
      }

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
  // The user session and env credentials are only a fallback for a local server: a hosted
  // one must authenticate every caller from its own request headers.
  const apiToolsOptions: APIToolsOptions = {
    allowEnvironmentCredentials: isLocal,
    getLocalSession: isLocal ? getLocalSession : undefined,
  };
  const server = new McpServer(
    { name: 'intlayer', version: packageJson.version },
    () => getToolAccess(apiToolsOptions)
  );
  const studioServer = requireToolAccess(server, 'studio');

  if (isLocal) {
    try {
      loadLoginTools(server, () => {
        void server.refreshTools();
      });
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

  try {
    // Always listed locally: it tells whether the browser login is done
    loadSessionTool(isLocal ? server : studioServer, apiToolsOptions);
    loadAccessKeyTools(studioServer, { ...apiToolsOptions, isLocal });
  } catch (error) {
    console.error('Error loading session and access key tools:', error);
  }

  try {
    loadAPITools(studioServer, apiToolsOptions);
  } catch (error) {
    console.error('Error loading API tools:', error);
  }

  try {
    loadAnalyticsTools(studioServer, apiToolsOptions);
    loadFunnelTools(studioServer, apiToolsOptions);
  } catch (error) {
    console.error('Error loading analytics tools:', error);
  }

  try {
    loadDatabaseTools(studioServer, apiToolsOptions);
  } catch (error) {
    console.error('Error loading database tools:', error);
  }

  try {
    loadFlagTools(studioServer, apiToolsOptions);
    loadExperimentTools(studioServer, apiToolsOptions);
  } catch (error) {
    console.error('Error loading flag and experiment tools:', error);
  }

  // Not on the hosted server: admin credentials have no reason to transit there
  if (isLocal) {
    try {
      loadAdminTools(requireToolAccess(server, 'admin'), apiToolsOptions);
    } catch (error) {
      console.error('Error loading admin tools:', error);
    }
  }

  return server;
};
