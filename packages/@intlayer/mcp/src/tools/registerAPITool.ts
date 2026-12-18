import type { IntlayerAPI } from '@intlayer/api';
import { z } from 'zod/mini';
import { authSchema, fail, ok } from './api';
import { type APIToolsOptions, getAuthenticatedAPI } from './apiAuth';
import type { McpServer } from './docs';

/** Behavior hints of a tool, shown to the client. */
export type ToolAnnotations = {
  readOnlyHint: boolean;
  destructiveHint?: boolean;
  openWorldHint?: boolean;
};

export const readOnly: ToolAnnotations = {
  readOnlyHint: true,
  openWorldHint: false,
};
export const additive: ToolAnnotations = {
  readOnlyHint: false,
  destructiveHint: false,
};
export const destructive: ToolAnnotations = {
  readOnlyHint: false,
  destructiveHint: true,
};

const toolArguments = z.looseObject(authSchema);

/**
 * Registers tools calling the Intlayer API: their arguments are validated
 * before any request, and the credentials are kept out of the payloads.
 *
 * @param server - MCP server.
 * @param options - Tool loader options.
 */
export const createAPIToolRegistrar =
  (server: McpServer, options: APIToolsOptions) =>
  <Shape extends Record<string, z.ZodMiniType>>(
    name: string,
    description: string,
    shape: Shape,
    annotations: ToolAnnotations,
    execute: (
      api: IntlayerAPI,
      input: z.output<z.ZodMiniObject<Shape>>
    ) => Promise<{ data: unknown }>
  ): void => {
    const schema = z.strictObject(shape);

    server.registerTool(
      name,
      { description, inputSchema: { ...authSchema, ...shape }, annotations },
      async (parameters: unknown) => {
        try {
          const { clientId, clientSecret, ...input } =
            toolArguments.parse(parameters);
          const validatedInput = schema.parse(input);
          const api = await getAuthenticatedAPI(
            { clientId, clientSecret },
            options
          );
          const { data } = await execute(api, validatedInput);

          return ok(data);
        } catch (error) {
          return fail(name, error);
        }
      }
    );
  };
