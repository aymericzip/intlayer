import { sendFlagUpdate } from '@controllers/eventListener.controller';
import type { Tool } from '@intlayer/ai';
import { tool } from '@intlayer/ai';
import { flagContract } from '@intlayer/backend-contract/flag';
import * as flagService from '@services/flag.service';
import type { DatabaseRequestContext } from '@utils/database/databaseRequest';
import { mapFlagToAPI } from '@utils/mapper/flag';
import { z } from 'zod/mini';
import type { FlagDocument } from '@/types/flag.types';
import type { CreateChangeTool } from './changeApproval';
import { formatDiff } from './formatDiff';
import { shapeToJsonSchema } from './mcpInProcessTools';
import { runTool } from './toolHelpers';

/** What the flag and experiment tools need from the chat request. */
export type FeatureToolsContext = {
  /** Project, environment and permissions of the session; throws without project. */
  getContext: () => DatabaseRequestContext;
  /** Refreshes the data of the dashboard, then opens a page. */
  showPage: (path: string) => void;
  /** Builds the tools that write, approved by the user. */
  createChangeTool: CreateChangeTool;
};

/** Page of the dashboard listing the flags. */
const FLAGS_PATH = '/flags';

const { routes } = flagContract;

const updateFlagValueSchema = z.object({
  ...routes.updateFlagValue.schemas.params.shape,
  ...routes.updateFlagValue.schemas.body.shape,
});
const updateFlagRulesSchema = z.object({
  ...routes.updateFlagRules.schemas.params.shape,
  ...routes.updateFlagRules.schemas.body.shape,
});
const createContentFlagSchema =
  routes.createContentFlag.schemas.body.shape.target;

/**
 * Fields of a flag the model needs.
 *
 * @param flag - Stored flag.
 */
const summarizeFlag = (flag: FlagDocument) => {
  const {
    key,
    kind,
    type,
    values,
    value,
    defaultValue,
    description,
    content,
    rules,
    isDeclared,
  } = mapFlagToAPI(flag);

  return {
    key,
    kind,
    type,
    values,
    value,
    defaultValue,
    description,
    content,
    rules,
    isDeclared,
  };
};

/**
 * Chat tools of the feature flags of the session environment. Each write is
 * pushed to `intlayer live` and opens the flags page.
 *
 * @param context - Session of the chat and actions on the dashboard.
 */
export const createFlagTools = ({
  getContext,
  showPage,
  createChangeTool,
}: FeatureToolsContext): Record<string, Tool<any, any>> => {
  /** Notifies a change of flag, shows it and summarizes it for the model. */
  const publishFlag = (flag: FlagDocument) => {
    sendFlagUpdate({ flags: [mapFlagToAPI(flag)], status: 'UPDATED' });
    showPage(FLAGS_PATH);

    return summarizeFlag(flag);
  };

  return {
    list_flags: tool({
      description:
        'List the feature flags of the current environment: key, allowed values, current value, linked content and rules.',
      inputSchema: shapeToJsonSchema({}),
      execute: async (): Promise<string> =>
        runTool(async () => {
          const { scope, assertPermission } = getContext();

          assertPermission('flag:read');

          return (await flagService.findFlags(scope)).map(summarizeFlag);
        }),
    }),

    create_content_flag: createChangeTool(
      'create_content_flag',
      'Create the flag driving which variant of a dictionary or of a database table is served. Its key is `content.<dictionaryKey>` or `table.<tableName>`, its values are `default` and the named variants. The target needs at least one named variant: create the variants first. Opens the flags page.',
      createContentFlagSchema.shape,
      (input) => {
        const { scope, session, assertPermission } = getContext();

        assertPermission('flag:write');

        const target = input as flagService.ContentFlagTarget;

        return {
          preview: {
            diff: formatDiff(undefined, {
              key: flagService.getContentFlagKey(target),
              target,
            }),
          },
          apply: async () =>
            publishFlag(
              await flagService.createContentFlag(
                scope,
                target,
                session.user.id
              )
            ),
        };
      }
    ),

    set_flag_value: createChangeTool(
      'set_flag_value',
      'Change the value every visitor of the current environment gets from a flag, unless a rule applies. Takes effect as soon as it is approved. Opens the flags page.',
      updateFlagValueSchema.shape,
      async ({ flagKey, value }) => {
        const { scope, session, assertPermission } = getContext();

        assertPermission('flag:write');

        const current = summarizeFlag(
          await flagService.getFlagByKey(scope, flagKey)
        );

        return {
          preview: { diff: formatDiff(current, { ...current, value }) },
          apply: async () =>
            publishFlag(
              await flagService.updateFlagValue(
                scope,
                flagKey,
                value,
                session.user.id
              )
            ),
        };
      }
    ),

    set_flag_rules: createChangeTool(
      'set_flag_rules',
      'Replace every targeting (`target`) and progressive rollout (`rollout`, percentage from 0 to 100) rule of a flag. Read the current rules with list_flags and send back the ones to keep. The rules of running experiments are kept automatically: never send them. Takes effect as soon as it is approved. Opens the flags page.',
      updateFlagRulesSchema.shape,
      async ({ flagKey, rules }) => {
        const { scope, session, assertPermission } = getContext();

        assertPermission('flag:write');

        const current = summarizeFlag(
          await flagService.getFlagByKey(scope, flagKey)
        );
        const experimentRules = current.rules.filter(
          ({ kind }) => kind === 'experiment'
        );

        return {
          preview: {
            diff: formatDiff(current, {
              ...current,
              rules: [...rules, ...experimentRules],
            }),
          },
          apply: async () =>
            publishFlag(
              await flagService.updateFlagRules(
                scope,
                flagKey,
                rules as flagService.FlagRuleInput[],
                session.user.id
              )
            ),
        };
      }
    ),
  };
};
