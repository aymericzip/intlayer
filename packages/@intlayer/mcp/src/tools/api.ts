import type { ContentNode } from '@intlayer/types/dictionary';
import { z } from 'zod/mini';
import { type APIToolsOptions, getAuthenticatedAPI } from './apiAuth';
import type { McpServer } from './docs';

type LoadAPITools = (server: McpServer, options?: APIToolsOptions) => void;

/** Optional access key credentials accepted by every authenticated tool. */
type AuthSchema = {
  clientId: z.ZodMiniOptional<z.ZodMiniString<string>>;
  clientSecret: z.ZodMiniOptional<z.ZodMiniString<string>>;
};

export const authSchema: AuthSchema = {
  clientId: z.optional(z.string()).register(z.globalRegistry, {
    description:
      'Intlayer OAuth2 client ID (access key). Prefer auth.clientId in the local project configuration or request headers on a hosted server.',
  }),
  clientSecret: z.optional(z.string()).register(z.globalRegistry, {
    description:
      'Intlayer OAuth2 client secret. Optional: prefer configuring credentials on the MCP server so the secret never appears in the conversation.',
  }),
};

/** Text content block returned by a tool call. */
type ToolTextContent = { type: 'text'; text: string };

/** Successful tool call result. */
export type ToolSuccessResult = { content: [ToolTextContent] };

/** Failed tool call result. */
export type ToolErrorResult = { content: [ToolTextContent]; isError: true };

export const ok = (data: unknown): ToolSuccessResult => ({
  content: [{ type: 'text' as const, text: JSON.stringify(data, null, 2) }],
});

export const fail = (label: string, error: unknown): ToolErrorResult => ({
  content: [
    {
      type: 'text' as const,
      text: `${label} failed: ${error instanceof Error ? error.message : String(error)}`,
    },
  ],
  isError: true as const,
});

export const loadAPITools: LoadAPITools = (server, options = {}) => {
  // ── Dictionaries ──────────────────────────────────────────────────────────

  server.registerTool(
    'intlayer-dictionaries-list',
    {
      title: 'List Dictionaries',
      description:
        'List all dictionaries for the selected project. Returns keys, IDs, and metadata.',
      inputSchema: {
        ...authSchema,
        page: z
          .optional(z.number())
          .register(z.globalRegistry, { description: 'Page number (1-based)' }),
        pageSize: z
          .optional(z.number())
          .register(z.globalRegistry, { description: 'Items per page' }),
      },
      annotations: { readOnlyHint: true },
    },
    async ({ clientId, clientSecret, page, pageSize }) => {
      try {
        const api = await getAuthenticatedAPI(
          { clientId, clientSecret },
          options
        );
        const result = await api.dictionary.getDictionaries({
          page,
          pageSize,
        });
        return ok(result);
      } catch (error) {
        return fail('List dictionaries', error);
      }
    }
  );

  server.registerTool(
    'intlayer-dictionary-get',
    {
      title: 'Get Dictionary',
      description: 'Get a dictionary by its key, including its full content.',
      inputSchema: {
        ...authSchema,
        dictionaryKey: z
          .string()
          .register(z.globalRegistry, { description: 'The dictionary key' }),
      },
      annotations: { readOnlyHint: true },
    },
    async ({ clientId, clientSecret, dictionaryKey }) => {
      try {
        const api = await getAuthenticatedAPI(
          { clientId, clientSecret },
          options
        );
        const result = await api.dictionary.getDictionary(dictionaryKey);
        return ok(result);
      } catch (error) {
        return fail('Get dictionary', error);
      }
    }
  );

  server.registerTool(
    'intlayer-dictionary-create',
    {
      title: 'Create Dictionary',
      description:
        'Create a new dictionary in the selected project, or a named variant of an existing one (same key, with `variant`), ex: the alternative text of an A/B test.',
      inputSchema: {
        ...authSchema,
        projectId: z.string().register(z.globalRegistry, {
          description:
            'ID of the Intlayer Studio project owning the dictionary. Must be the currently selected project.',
        }),
        key: z.string().register(z.globalRegistry, {
          description:
            'Unique key for the dictionary. For a variant, the key of the existing dictionary.',
        }),
        variant: z.optional(z.string()).register(z.globalRegistry, {
          description:
            'Name of the variant to create, ex: `urgent`. Omit it to create the default entry.',
        }),
        title: z
          .optional(z.string())
          .register(z.globalRegistry, { description: 'Human-readable title' }),
        description: z.optional(z.string()).register(z.globalRegistry, {
          description: 'Description of the dictionary',
        }),
        content: z
          .optional(z.record(z.string(), z.unknown()))
          .register(z.globalRegistry, {
            description: 'Initial content as JSON object',
          }),
      },
      annotations: { destructiveHint: false },
    },
    async ({
      clientId,
      clientSecret,
      projectId,
      key,
      variant,
      title,
      description,
      content,
    }) => {
      try {
        const api = await getAuthenticatedAPI(
          { clientId, clientSecret },
          options
        );
        const result = await api.dictionary.addDictionary({
          dictionary: {
            key,
            ...(variant && { variant }),
            title,
            description,
            content: content as ContentNode | undefined,
            projectIds: [projectId],
          },
        });
        return ok(result);
      } catch (error) {
        return fail('Create dictionary', error);
      }
    }
  );

  server.registerTool(
    'intlayer-dictionary-update',
    {
      title: 'Update Dictionary',
      description: 'Update an existing dictionary content or metadata.',
      inputSchema: {
        ...authSchema,
        id: z
          .string()
          .register(z.globalRegistry, { description: 'Dictionary ID' }),
        key: z.optional(z.string()).register(z.globalRegistry, {
          description: 'New key for the dictionary',
        }),
        title: z
          .optional(z.string())
          .register(z.globalRegistry, { description: 'New title' }),
        description: z
          .optional(z.string())
          .register(z.globalRegistry, { description: 'New description' }),
        content: z
          .optional(z.record(z.string(), z.unknown()))
          .register(z.globalRegistry, {
            description: 'Updated content as JSON object',
          }),
      },
      annotations: { destructiveHint: true },
    },
    async ({
      clientId,
      clientSecret,
      id,
      key,
      title,
      description,
      content,
    }) => {
      try {
        const api = await getAuthenticatedAPI(
          { clientId, clientSecret },
          options
        );
        const result = await api.dictionary.updateDictionary({
          id,
          key,
          title,
          description,
          content,
        });
        return ok(result);
      } catch (error) {
        return fail('Update dictionary', error);
      }
    }
  );

  server.registerTool(
    'intlayer-dictionary-delete',
    {
      title: 'Delete Dictionary',
      description:
        'Delete a dictionary by its ID. This action is irreversible.',
      inputSchema: {
        ...authSchema,
        dictionaryId: z.string().register(z.globalRegistry, {
          description: 'Dictionary ID to delete',
        }),
      },
      annotations: { destructiveHint: true },
    },
    async ({ clientId, clientSecret, dictionaryId }) => {
      try {
        const api = await getAuthenticatedAPI(
          { clientId, clientSecret },
          options
        );
        const result = await api.dictionary.deleteDictionary(dictionaryId);
        return ok(result);
      } catch (error) {
        return fail('Delete dictionary', error);
      }
    }
  );

  // ── Tags ──────────────────────────────────────────────────────────────────

  server.registerTool(
    'intlayer-tags-list',
    {
      title: 'List Tags',
      description: 'List all tags for the selected organization.',
      inputSchema: {
        ...authSchema,
        page: z
          .optional(z.number())
          .register(z.globalRegistry, { description: 'Page number (1-based)' }),
        pageSize: z
          .optional(z.number())
          .register(z.globalRegistry, { description: 'Items per page' }),
      },
      annotations: { readOnlyHint: true },
    },
    async ({ clientId, clientSecret, page, pageSize }) => {
      try {
        const api = await getAuthenticatedAPI(
          { clientId, clientSecret },
          options
        );
        const result = await api.tag.getTags({ page, pageSize });
        return ok(result);
      } catch (error) {
        return fail('List tags', error);
      }
    }
  );

  server.registerTool(
    'intlayer-tag-create',
    {
      title: 'Create Tag',
      description:
        'Create a new tag in the organization. Tags can be used to group dictionaries and provide AI context.',
      inputSchema: {
        ...authSchema,
        key: z
          .string()
          .register(z.globalRegistry, { description: 'Unique tag key' }),
        name: z.optional(z.string()).register(z.globalRegistry, {
          description: 'Display name for the tag',
        }),
        description: z.optional(z.string()).register(z.globalRegistry, {
          description: 'Description of the tag',
        }),
        instructions: z.optional(z.string()).register(z.globalRegistry, {
          description: 'AI instructions to apply when this tag is used',
        }),
      },
      annotations: { destructiveHint: false },
    },
    async ({
      clientId,
      clientSecret,
      key,
      name,
      description,
      instructions,
    }) => {
      try {
        const api = await getAuthenticatedAPI(
          { clientId, clientSecret },
          options
        );
        const result = await api.tag.addTag({
          key,
          name,
          description,
          instructions,
        });
        return ok(result);
      } catch (error) {
        return fail('Create tag', error);
      }
    }
  );

  server.registerTool(
    'intlayer-tag-update',
    {
      title: 'Update Tag',
      description: 'Update an existing tag.',
      inputSchema: {
        ...authSchema,
        tagId: z
          .string()
          .register(z.globalRegistry, { description: 'Tag ID to update' }),
        key: z
          .optional(z.string())
          .register(z.globalRegistry, { description: 'New key' }),
        name: z
          .optional(z.string())
          .register(z.globalRegistry, { description: 'New display name' }),
        description: z
          .optional(z.string())
          .register(z.globalRegistry, { description: 'New description' }),
        instructions: z
          .optional(z.string())
          .register(z.globalRegistry, { description: 'New AI instructions' }),
      },
      annotations: { destructiveHint: true },
    },
    async ({
      clientId,
      clientSecret,
      tagId,
      key,
      name,
      description,
      instructions,
    }) => {
      try {
        const api = await getAuthenticatedAPI(
          { clientId, clientSecret },
          options
        );
        const result = await api.tag.updateTag(tagId, {
          key,
          name,
          description,
          instructions,
        });
        return ok(result);
      } catch (error) {
        return fail('Update tag', error);
      }
    }
  );

  server.registerTool(
    'intlayer-tag-delete',
    {
      title: 'Delete Tag',
      description: 'Delete a tag by its ID.',
      inputSchema: {
        ...authSchema,
        tagId: z
          .string()
          .register(z.globalRegistry, { description: 'Tag ID to delete' }),
      },
      annotations: { destructiveHint: true },
    },
    async ({ clientId, clientSecret, tagId }) => {
      try {
        const api = await getAuthenticatedAPI(
          { clientId, clientSecret },
          options
        );
        const result = await api.tag.deleteTag(tagId);
        return ok(result);
      } catch (error) {
        return fail('Delete tag', error);
      }
    }
  );

  // ── Organizations ─────────────────────────────────────────────────────────

  server.registerTool(
    'intlayer-organizations-list',
    {
      title: 'List Organizations',
      description: 'List all organizations the authenticated user belongs to.',
      inputSchema: {
        ...authSchema,
        page: z
          .optional(z.number())
          .register(z.globalRegistry, { description: 'Page number (1-based)' }),
        pageSize: z
          .optional(z.number())
          .register(z.globalRegistry, { description: 'Items per page' }),
      },
      annotations: { readOnlyHint: true },
    },
    async ({ clientId, clientSecret, page, pageSize }) => {
      try {
        const api = await getAuthenticatedAPI(
          { clientId, clientSecret },
          options
        );
        const result = await api.organization.getOrganizations({
          page,
          pageSize,
        });
        return ok(result);
      } catch (error) {
        return fail('List organizations', error);
      }
    }
  );

  server.registerTool(
    'intlayer-organization-select',
    {
      title: 'Select Organization',
      description:
        'Select an organization as the current active organization. Required before accessing organization-specific resources.',
      inputSchema: {
        ...authSchema,
        organizationId: z.string().register(z.globalRegistry, {
          description: 'Organization ID to select',
        }),
      },
      annotations: { destructiveHint: false },
    },
    async ({ clientId, clientSecret, organizationId }) => {
      try {
        const api = await getAuthenticatedAPI(
          { clientId, clientSecret },
          options
        );
        const result =
          await api.organization.selectOrganization(organizationId);
        return ok(result);
      } catch (error) {
        return fail('Select organization', error);
      }
    }
  );

  server.registerTool(
    'intlayer-organization-update',
    {
      title: 'Update Organization',
      description: 'Update the selected organization name or settings.',
      inputSchema: {
        ...authSchema,
        name: z
          .optional(z.string())
          .register(z.globalRegistry, { description: 'New organization name' }),
      },
      annotations: { destructiveHint: true },
    },
    async ({ clientId, clientSecret, name }) => {
      try {
        const api = await getAuthenticatedAPI(
          { clientId, clientSecret },
          options
        );
        const result = await api.organization.updateOrganization({
          name,
        });
        return ok(result);
      } catch (error) {
        return fail('Update organization', error);
      }
    }
  );

  // ── Projects ──────────────────────────────────────────────────────────────

  server.registerTool(
    'intlayer-cms-projects-list',
    {
      title: 'List Intlayer Studio Projects',
      description:
        'List all Intlayer Studio projects for the selected organization. These are server-side projects, not local project directories.',
      inputSchema: {
        ...authSchema,
        page: z
          .optional(z.number())
          .register(z.globalRegistry, { description: 'Page number (1-based)' }),
        pageSize: z
          .optional(z.number())
          .register(z.globalRegistry, { description: 'Items per page' }),
      },
      annotations: { readOnlyHint: true },
    },
    async ({ clientId, clientSecret, page, pageSize }) => {
      try {
        const api = await getAuthenticatedAPI(
          { clientId, clientSecret },
          options
        );
        const result = await api.project.getProjects({ page, pageSize });
        return ok(result);
      } catch (error) {
        return fail('List Intlayer Studio projects', error);
      }
    }
  );

  server.registerTool(
    'intlayer-cms-project-select',
    {
      title: 'Select Intlayer Studio Project',
      description:
        'Select an Intlayer Studio project as the current active project. Required before accessing project-specific dictionaries.',
      inputSchema: {
        ...authSchema,
        projectId: z
          .string()
          .register(z.globalRegistry, { description: 'Project ID to select' }),
      },
      annotations: { destructiveHint: false },
    },
    async ({ clientId, clientSecret, projectId }) => {
      try {
        const api = await getAuthenticatedAPI(
          { clientId, clientSecret },
          options
        );
        const result = await api.project.selectProject(projectId);
        return ok(result);
      } catch (error) {
        return fail('Select Intlayer Studio project', error);
      }
    }
  );

  server.registerTool(
    'intlayer-cms-project-create',
    {
      title: 'Create Intlayer Studio Project',
      description:
        'Create a new Intlayer Studio project in the selected organization.',
      inputSchema: {
        ...authSchema,
        name: z
          .string()
          .register(z.globalRegistry, { description: 'Project name' }),
      },
      annotations: { destructiveHint: false },
    },
    async ({ clientId, clientSecret, name }) => {
      try {
        const api = await getAuthenticatedAPI(
          { clientId, clientSecret },
          options
        );
        const result = await api.project.addProject({ name });
        return ok(result);
      } catch (error) {
        return fail('Create Intlayer Studio project', error);
      }
    }
  );

  server.registerTool(
    'intlayer-cms-project-update',
    {
      title: 'Update Intlayer Studio Project',
      description: 'Update the selected Intlayer Studio project settings.',
      inputSchema: {
        ...authSchema,
        name: z
          .optional(z.string())
          .register(z.globalRegistry, { description: 'New project name' }),
      },
      annotations: { destructiveHint: true },
    },
    async ({ clientId, clientSecret, name }) => {
      try {
        const api = await getAuthenticatedAPI(
          { clientId, clientSecret },
          options
        );
        const result = await api.project.updateProject({ name });
        return ok(result);
      } catch (error) {
        return fail('Update Intlayer Studio project', error);
      }
    }
  );

  // ── Environments ──────────────────────────────────────────────────────────

  server.registerTool(
    'intlayer-cms-environment-select',
    {
      title: 'Select Intlayer Studio Environment',
      description:
        'Select an Intlayer Studio environment as the current active environment. Required before accessing environment-specific dictionaries.',
      inputSchema: {
        ...authSchema,
        environmentId: z.string().register(z.globalRegistry, {
          description: 'Environment ID to select',
        }),
      },
      annotations: { destructiveHint: false },
    },
    async ({ clientId, clientSecret, environmentId }) => {
      try {
        const api = await getAuthenticatedAPI(
          { clientId, clientSecret },
          options
        );
        const result = await api.environment.selectEnvironment(environmentId);
        return ok(result);
      } catch (error) {
        return fail('Select Intlayer Studio environment', error);
      }
    }
  );

  server.registerTool(
    'intlayer-cms-environment-reset',
    {
      title: 'Reset Intlayer Studio Environment to Production',
      description:
        'Reset the current active environment to the default production environment.',
      inputSchema: {
        ...authSchema,
      },
      annotations: { destructiveHint: false },
    },
    async ({ clientId, clientSecret }) => {
      try {
        const api = await getAuthenticatedAPI(
          { clientId, clientSecret },
          options
        );
        const result = await api.environment.resetToProductionEnvironment();
        return ok(result);
      } catch (error) {
        return fail('Reset Intlayer Studio environment', error);
      }
    }
  );

  server.registerTool(
    'intlayer-cms-environment-create',
    {
      title: 'Create Intlayer Studio Environment',
      description:
        'Create a new Intlayer Studio environment in the selected project.',
      inputSchema: {
        ...authSchema,
        name: z
          .string()
          .register(z.globalRegistry, { description: 'Environment name' }),
      },
      annotations: { destructiveHint: false },
    },
    async ({ clientId, clientSecret, name }) => {
      try {
        const api = await getAuthenticatedAPI(
          { clientId, clientSecret },
          options
        );
        const result = await api.environment.addEnvironment({ name });
        return ok(result);
      } catch (error) {
        return fail('Create Intlayer Studio environment', error);
      }
    }
  );

  server.registerTool(
    'intlayer-cms-environment-update',
    {
      title: 'Update Intlayer Studio Environment',
      description: 'Update the selected Intlayer Studio environment settings.',
      inputSchema: {
        ...authSchema,
        environmentId: z.string().register(z.globalRegistry, {
          description: 'Environment ID to update',
        }),
        name: z
          .optional(z.string())
          .register(z.globalRegistry, { description: 'New environment name' }),
      },
      annotations: { destructiveHint: true },
    },
    async ({ clientId, clientSecret, environmentId, name }) => {
      try {
        const api = await getAuthenticatedAPI(
          { clientId, clientSecret },
          options
        );
        const result = await api.environment.updateEnvironment(environmentId, {
          name,
        });
        return ok(result);
      } catch (error) {
        return fail('Update Intlayer Studio environment', error);
      }
    }
  );

  server.registerTool(
    'intlayer-cms-environment-delete',
    {
      title: 'Delete Intlayer Studio Environment',
      description: 'Delete an Intlayer Studio environment by its ID.',
      inputSchema: {
        ...authSchema,
        environmentId: z.string().register(z.globalRegistry, {
          description: 'Environment ID to delete',
        }),
      },
      annotations: { destructiveHint: true },
    },
    async ({ clientId, clientSecret, environmentId }) => {
      try {
        const api = await getAuthenticatedAPI(
          { clientId, clientSecret },
          options
        );
        const result = await api.environment.deleteEnvironment(environmentId);
        return ok(result);
      } catch (error) {
        return fail('Delete Intlayer Studio environment', error);
      }
    }
  );

  server.registerTool(
    'intlayer-cms-environment-migrate',
    {
      title: 'Migrate Intlayer Studio Environment',
      description:
        'Migrate dictionaries and configuration from one environment to another.',
      inputSchema: {
        ...authSchema,
        sourceEnvironmentId: z
          .string()
          .register(z.globalRegistry, { description: 'Source environment ID' }),
        targetEnvironmentId: z
          .string()
          .register(z.globalRegistry, { description: 'Target environment ID' }),
        strategy: z
          .enum(['overwrite', 'fill-missing'])
          .register(z.globalRegistry, {
            description:
              'Migration strategy: overwrite existing or only fill missing',
          }),
        migrateContent: z.optional(z.boolean()).register(z.globalRegistry, {
          description: 'Whether to migrate content (dictionaries)',
        }),
        migrateConfiguration: z
          .optional(z.boolean())
          .register(z.globalRegistry, {
            description: 'Whether to migrate environment configuration',
          }),
      },
      annotations: { destructiveHint: true },
    },
    async ({
      clientId,
      clientSecret,
      sourceEnvironmentId,
      targetEnvironmentId,
      strategy,
      migrateContent,
      migrateConfiguration,
    }) => {
      try {
        const api = await getAuthenticatedAPI(
          { clientId, clientSecret },
          options
        );
        const result = await api.environment.migrateEnvironment({
          sourceEnvironmentId,
          targetEnvironmentId,
          strategy,
          migrateContent,
          migrateConfiguration,
        });
        return ok(result);
      } catch (error) {
        return fail('Migrate Intlayer Studio environment', error);
      }
    }
  );
};
