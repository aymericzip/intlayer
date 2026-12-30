import { analyticsContract } from '@intlayer/backend-contract/analytics';
import type { APIToolsOptions } from './apiAuth';
import type { McpServer } from './docs';
import {
  additive,
  createAPIToolRegistrar,
  destructive,
  readOnly,
} from './registerAPITool';

const { routes } = analyticsContract;
const funnelIdShape = routes.updateFunnel.schemas.params.shape;
const funnelShape = routes.addFunnel.schemas.body.shape;

/** How to fill the steps of a funnel. */
export const FUNNEL_STEPS_GUIDE: string =
  'Steps are reached in order within one visit; other pages may come in between. Each step has a unique `id` (ex: "step-1") and is reached with any of its `targets`: `type: "page"` with a pathname without its locale prefix (`/pricing` covers `/fr/pricing`, `*` matches any characters), or `type: "goal"` with the exact name of a `track()` goal.';

/**
 * Registers the analytics funnel tools. Reads need `analytics:read`, writes
 * `analytics:write`.
 *
 * @param server - MCP server.
 * @param options - Tool loader options.
 */
export const loadFunnelTools = (
  server: McpServer,
  options: APIToolsOptions = {}
): void => {
  const register = createAPIToolRegistrar(server, options);

  register(
    'intlayer-funnel-list',
    'List the analytics funnels saved in the project, with their steps.',
    {},
    readOnly,
    (api) => api.analytics.getFunnels()
  );

  register(
    'intlayer-funnel-targets',
    'List the pages and `track()` goals seen on the project, with their counts, to build funnel steps from. `range` is the window they were seen in (default 30d).',
    routes.getFunnelTargets.schemas.querystring.shape,
    readOnly,
    (api, { range = '30d' }) => api.analytics.getFunnelTargets(range)
  );

  register(
    'intlayer-funnel-report',
    `Compute the conversion of the visits through funnel steps, saved or not: visits and median time per step, what the lost visits did next, and the breakdown by language and country. ${FUNNEL_STEPS_GUIDE}`,
    routes.runFunnelReport.schemas.body.shape,
    readOnly,
    (api, body) => api.analytics.runFunnelReport(body)
  );

  register(
    'intlayer-funnel-create',
    `Save an analytics funnel in the project, shown in the Analytics page of the dashboard (/analytics#funnels). See intlayer-funnel-list first, to avoid a duplicate. ${FUNNEL_STEPS_GUIDE}`,
    funnelShape,
    additive,
    (api, body) => api.analytics.addFunnel(body)
  );

  register(
    'intlayer-funnel-update',
    `Replace the name and the whole list of steps of a saved funnel. ${FUNNEL_STEPS_GUIDE}`,
    { ...funnelShape, ...funnelIdShape },
    destructive,
    (api, { funnelId, ...body }) => api.analytics.updateFunnel(funnelId, body)
  );

  register(
    'intlayer-funnel-delete',
    'Delete a saved funnel. The recorded visits are kept.',
    funnelIdShape,
    destructive,
    (api, { funnelId }) => api.analytics.deleteFunnel(funnelId)
  );
};
