import { jsonSchema, tool } from '@intlayer/ai';
import { loadDocsTools } from '@intlayer/mcp/tools';
import { z } from 'zod/mini';

type ZodShape = Record<string, z.ZodMiniType>;

/** The JSON schema shape `jsonSchema()` accepts (draft-7). */
type AcceptedJSONSchema = Extract<
  Parameters<typeof jsonSchema>[0],
  { type?: unknown }
>;

type CollectedTool = {
  description: string;
  inputShape: ZodShape;
  handler: (params: any) => Promise<{
    content: { type: string; text: string }[];
    isError?: boolean;
  }>;
};

const createToolCollector = () => {
  const collected: Record<string, CollectedTool> = {};

  const server = {
    registerTool(name: string, config: any, handler: CollectedTool['handler']) {
      const inputShape: ZodShape = {};
      for (const [key, value] of Object.entries(config.inputSchema ?? {})) {
        if (value instanceof z.ZodMiniType) {
          inputShape[key] = value as z.ZodMiniType;
        }
      }
      collected[name] = {
        description: config.description ?? config.title ?? name,
        inputShape,
        handler,
      };
    },
  };

  return { server, collected };
};

/**
 * Input schema of a chat tool from the fields of a zod object.
 *
 * @param shape - Fields, by name.
 */
export const shapeToJsonSchema = (
  shape: ZodShape
): ReturnType<typeof jsonSchema> => {
  const { $schema: _schema, ...raw } = z.toJSONSchema(z.object(shape), {
    target: 'draft-7',
  });
  return jsonSchema({ type: 'object', ...raw } as AcceptedJSONSchema);
};

const resultToString = (result: {
  content: { type: string; text: string }[];
}) => result.content.map((c) => c.text).join('\n');

/** Only public documentation tools can be shared across chat sessions. */
export const loadMCPToolsInProcess = async (): Promise<Record<string, any>> => {
  const { server, collected } = createToolCollector();

  await loadDocsTools(server);

  const tools: Record<string, any> = {};

  for (const [name, { description, inputShape, handler }] of Object.entries(
    collected
  )) {
    tools[name] = tool({
      description,
      inputSchema:
        Object.keys(inputShape).length > 0
          ? shapeToJsonSchema(inputShape)
          : jsonSchema({ type: 'object', properties: {} }),
      execute: async (params) =>
        resultToString(await handler(z.object(inputShape).parse(params))),
    });
  }

  return tools;
};
