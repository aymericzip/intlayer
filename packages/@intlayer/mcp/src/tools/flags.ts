import { flagContract } from '@intlayer/backend-contract/flag';
import type { APIToolsOptions } from './apiAuth';
import type { McpServer } from './docs';
import {
  additive,
  createAPIToolRegistrar,
  destructive,
  readOnly,
} from './registerAPITool';

const { routes } = flagContract;

/**
 * Registers the feature flag tools, scoped to the project and environment of
 * the caller. Reads need `flag:read`, writes `flag:write`. Deleting a flag
 * stays in the dashboard.
 *
 * @param server - MCP server.
 * @param options - Tool loader options.
 */
export const loadFlagTools = (
  server: McpServer,
  options: APIToolsOptions = {}
): void => {
  const register = createAPIToolRegistrar(server, options);

  register(
    'intlayer-flag-list',
    'List the feature flags of the selected environment: key, allowed values, current value, linked content and rules.',
    {},
    readOnly,
    (api) => api.flag.getFlags()
  );

  register(
    'intlayer-flag-create-content',
    'Create the flag driving which variant of a dictionary or of a database table is served. Its key is `content.<dictionaryKey>` or `table.<tableName>`, its values are `default` and the named variants. Create the variants first (intlayer-dictionary-create with `variant`). A flag read by the code is declared in `intlayer.config.ts` (`flags`) and published with `intlayer config push` instead.',
    routes.createContentFlag.schemas.body.shape,
    additive,
    (api, body) => api.flag.createContentFlag(body)
  );

  register(
    'intlayer-flag-set',
    'Change the value every visitor of the selected environment gets from a flag, unless a rule applies. Takes effect immediately, production included.',
    {
      ...routes.updateFlagValue.schemas.params.shape,
      ...routes.updateFlagValue.schemas.body.shape,
    },
    destructive,
    (api, { flagKey, value }) => api.flag.updateFlagValue(flagKey, { value })
  );

  register(
    'intlayer-flag-set-rules',
    'Replace every targeting (`target`) and progressive rollout (`rollout`, percentage from 0 to 100) rule of a flag. Read the current rules with intlayer-flag-list and send back the ones to keep. The rules of running experiments are kept automatically: never send them. Takes effect immediately, production included.',
    {
      ...routes.updateFlagRules.schemas.params.shape,
      ...routes.updateFlagRules.schemas.body.shape,
    },
    destructive,
    (api, { flagKey, rules }) => api.flag.updateFlagRules(flagKey, { rules })
  );
};
