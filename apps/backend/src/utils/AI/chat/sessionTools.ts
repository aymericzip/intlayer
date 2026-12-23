import { type Tool, tool } from '@intlayer/ai';
import type {
  ApprovedChange,
  ChangeApproval,
} from '@intlayer/backend-contract/ai';
import { objectIdSchema } from '@intlayer/backend-contract/common';
import * as dictionaryService from '@services/dictionary.service';
import * as organizationService from '@services/organization.service';
import * as projectService from '@services/project.service';
import * as tagService from '@services/tag.service';
import * as userService from '@services/user.service';
import { GenericError } from '@utils/errors';
import { mapDictionaryToAPI } from '@utils/mapper/dictionary';
import { hasPermission, type Permission } from '@utils/permissions';
import { z } from 'zod/mini';
import type { DictionaryDocument } from '@/types/dictionary.types';
import type { Session } from '@/types/session.types';
import type { Tag } from '@/types/tag.types';
import {
  createChangeToolBuilder,
  getApprovalScope,
  type PreparedChange,
} from './changeApproval';
import { canReadProject, getChatProjectContext } from './chatAccess';
import { createDatabaseTools } from './databaseTools';
import {
  DICTIONARY_CONTENT_SYNTAX_GUIDE,
  prepareChatContent,
} from './dictionaryContent';
import { createExperimentTools } from './experimentTools';
import { createFlagTools } from './flagTools';
import { formatDiff } from './formatDiff';
import { shapeToJsonSchema } from './mcpInProcessTools';
import { runTool } from './toolHelpers';

export type ClientAction =
  | { type: 'navigate'; path: string }
  | { type: 'invalidate_queries' }
  | { type: 'request_approval'; approval: ChangeApproval }
  | { type: 'select_organization'; organizationId: string }
  | { type: 'unselect_organization' }
  | { type: 'select_project'; projectId: string }
  | { type: 'unselect_project' };

type SessionToolsOptions = {
  session: Session;
  /** Apply the changes instead of asking the user to approve them. */
  isApproved?: boolean;
  onAction?: (action: ClientAction) => void;
};

const pagination = {
  page: z.optional(z.int().check(z.gte(1))),
  pageSize: z.optional(z.int().check(z.gte(1), z.lte(1000))),
};
const dictionaryTarget = {
  key: z.string(),
  variant: z.optional(z.string()),
};
const dictionaryFields = {
  ...dictionaryTarget,
  title: z.optional(z.string()),
  description: z.optional(z.string()),
  content: z.optional(z.record(z.string(), z.unknown())),
};
const tagFields = {
  key: z.string(),
  name: z.optional(z.string()),
  description: z.optional(z.string()),
  instructions: z.optional(z.string()),
};
const nameField = { name: z.string() };

const summarizeTag = ({ id, key, name, description, instructions }: Tag) => ({
  id,
  key,
  name,
  description,
  instructions,
});

const summarizeDictionary = ({
  id,
  key,
  variant,
  title,
  description,
}: DictionaryDocument) => ({
  id,
  key,
  variant,
  title,
  description,
});

const summarizeEntity = ({ id, name }: { id: unknown; name?: string }) => ({
  id,
  name,
});

const deny = (): never => {
  throw new GenericError('PERMISSION_DENIED');
};

/** Session data and authorization targets always come from the server. */
export const createSessionTools = ({
  session,
  isApproved,
  onAction,
}: SessionToolsOptions): Record<string, Tool<any, any>> => {
  const { user, organization, project, roles } = session;
  const getContext = () => getChatProjectContext(session);
  const showPage = (path: string) => {
    onAction?.({ type: 'invalidate_queries' });
    onAction?.({ type: 'navigate', path });
  };

  /** Check grants before a lookup and strip unrecognized model arguments. */
  const sessionTool = <Shape extends Record<string, z.ZodMiniType>>(
    permission: Permission,
    description: string,
    shape: Shape,
    execute: (input: z.output<z.ZodMiniObject<Shape>>) => Promise<unknown>
  ) =>
    tool({
      description,
      inputSchema: shapeToJsonSchema(shape),
      execute: async (input): Promise<string> =>
        runTool(async () => {
          if (!session.permissions.includes(permission)) deny();
          return execute(z.object(shape).parse(input));
        }),
    });

  const createChangeTool = createChangeToolBuilder({
    session,
    isApproved,
    onApprovalRequest: (approval) =>
      onAction?.({ type: 'request_approval', approval }),
  });

  /** Check grants before preparing a change the user will approve. */
  const changeTool = <Shape extends Record<string, z.ZodMiniType>>(
    permission: Permission,
    name: string,
    description: string,
    shape: Shape,
    prepare: (
      input: z.output<z.ZodMiniObject<Shape>>
    ) => Promise<PreparedChange>
  ) =>
    createChangeTool(name, description, shape, async (input) => {
      if (!session.permissions.includes(permission)) deny();
      return prepare(input);
    });

  /** Dictionary tools read or replace whole entries, including every locale. */
  const getDictionaryScope = (
    permission: 'dictionary:read' | 'dictionary:write' | 'dictionary:admin'
  ) => {
    const { scope } = getContext();
    if (
      session.allowedLocales != null ||
      !hasPermission(
        roles,
        'dictionary:read'
      )({ ...session, targetDictionaries: [] }) ||
      (permission !== 'dictionary:read' &&
        !hasPermission(roles, permission)(session))
    )
      deny();
    return { projectIds: scope.projectId, environmentId: scope.environmentId };
  };

  const checkDictionaries = (
    entries: DictionaryDocument[],
    scope: ReturnType<typeof getDictionaryScope>
  ) => {
    if (
      entries.some(
        (entry) =>
          !entry.projectIds.map(String).includes(String(scope.projectIds)) ||
          String(entry.environmentId ?? null) !== String(scope.environmentId)
      ) ||
      !hasPermission(
        roles,
        'dictionary:read'
      )({
        ...session,
        targetDictionaries: entries,
      })
    )
      deny();
  };

  const findDictionaryEntry = async (
    key: string,
    variant: string | undefined,
    permission: 'dictionary:read' | 'dictionary:write' | 'dictionary:admin'
  ) => {
    const scope = getDictionaryScope(permission);
    const entries = await dictionaryService.getDictionariesByKeys(
      [key],
      scope.projectIds,
      scope.environmentId
    );
    checkDictionaries(entries, scope);
    const dictionary = entries.find(
      (entry) => (entry.variant ?? 'default') === (variant ?? 'default')
    );
    return { dictionary, entries, scope };
  };

  const getTagScope = () => {
    if (!project || !organization) return deny();
    return { organizationId: organization.id, projectId: project.id };
  };

  const checkTags = (
    permission: 'tag:read' | 'tag:write' | 'tag:admin',
    tags: Pick<Tag, 'projectId' | 'organizationId'>[]
  ) => {
    const scope = getTagScope();
    if (
      tags.some(
        (tag) =>
          String(tag.organizationId) !== String(scope.organizationId) ||
          String(tag.projectId) !== String(scope.projectId)
      ) ||
      !hasPermission(roles, permission)({ ...session, targetTags: tags })
    )
      deny();
  };

  const findTag = async (
    key: string,
    permission: 'tag:read' | 'tag:write' | 'tag:admin'
  ) => {
    const scope = getTagScope();
    checkTags(permission, [scope]);
    const tags = await tagService.findTags({ ...scope, key }, 0, 1);
    checkTags(permission, tags);
    if (!tags[0]) throw new GenericError('TAG_NOT_FOUND');
    return tags[0];
  };

  const getOrganization = (
    permission: 'organization:read' | 'organization:write'
  ) => {
    if (
      !organization ||
      !hasPermission(
        roles,
        permission
      )({
        ...session,
        targetOrganizations: [organization],
      })
    )
      return deny();
    return organization;
  };

  /** A bearer token cannot change the dashboard session or enumerate other projects. */
  const requireBrowserSession = () => {
    if (session.authType !== 'session' || !session.session?.id) deny();
  };

  const projectFilter = () => {
    if (!organization) return deny();
    if (session.authType === 'oauth2' && !project) return deny();
    return {
      organizationId: organization.id,
      ...(session.authType === 'oauth2' && { _id: project?.id }),
      ...(!roles.includes('admin') &&
        !roles.includes('org_admin') && {
          $or: [
            { membersIds: user.id },
            { viewersIds: user.id },
            { adminsIds: user.id },
          ],
        }),
    };
  };

  return {
    ...createFlagTools({ getContext, showPage, createChangeTool }),
    ...createExperimentTools({ getContext, showPage, createChangeTool }),
    ...createDatabaseTools({ getContext, showPage, createChangeTool }),

    list_dictionaries: sessionTool(
      'dictionary:read',
      'List dictionaries and variants of the current project environment.',
      pagination,
      async ({ page = 1, pageSize = 20 }) => {
        const filters = getDictionaryScope('dictionary:read');
        const entries = await dictionaryService.findDictionaries(
          filters,
          (page - 1) * pageSize,
          pageSize,
          undefined,
          false
        );
        checkDictionaries(entries, filters);
        return {
          data: entries.map(summarizeDictionary),
          total: await dictionaryService.countDictionaries(filters),
          page,
          pageSize,
        };
      }
    ),

    get_dictionary: sessionTool(
      'dictionary:read',
      'Read the latest content and named variants of a dictionary. Omit variant for the default entry.',
      dictionaryTarget,
      async ({ key, variant }) => {
        const { dictionary, entries } = await findDictionaryEntry(
          key,
          variant,
          'dictionary:read'
        );
        if (!dictionary)
          throw new GenericError('DICTIONARY_NOT_FOUND', { key, variant });
        return {
          ...summarizeDictionary(dictionary),
          variants: entries
            .map((entry) => entry.variant)
            .filter((name) => typeof name === 'string' && name !== 'default'),
          content: mapDictionaryToAPI(dictionary).content,
        };
      }
    ),

    create_dictionary: changeTool(
      'dictionary:write',
      'create_dictionary',
      `Create a dictionary or a named variant with the same key. Include every locale in content. ${DICTIONARY_CONTENT_SYNTAX_GUIDE}`,
      dictionaryFields,
      async ({ key, variant, title, description, content: writtenContent }) => {
        const preparedContent = prepareChatContent(writtenContent ?? {});
        if (preparedContent.error !== undefined)
          return { error: preparedContent.error };
        const { content } = preparedContent;
        const { dictionary, scope } = await findDictionaryEntry(
          key,
          variant,
          'dictionary:write'
        );
        if (dictionary)
          return {
            error: variant
              ? `Dictionary "${key}" already has a variant "${variant}"`
              : `Dictionary "${key}" already exists`,
          };
        return {
          preview: {
            diff: formatDiff(undefined, {
              key,
              variant,
              title,
              description,
              content,
            }),
          },
          apply: async () =>
            summarizeDictionary(
              await dictionaryService.createDictionary({
                key,
                title,
                description,
                ...(variant && variant !== 'default' && { variant }),
                projectIds: [String(scope.projectIds)],
                environmentId: scope.environmentId,
                content: new Map([['v1', { content }]]),
                creatorId: user.id,
              })
            ),
        };
      }
    ),

    update_dictionary: changeTool(
      'dictionary:write',
      'update_dictionary',
      `Update a dictionary or named variant. New content replaces the whole content in a new version. ${DICTIONARY_CONTENT_SYNTAX_GUIDE}`,
      { ...dictionaryFields, tags: z.optional(z.array(z.string())) },
      async ({ key, variant, content: writtenContent, ...metadata }) => {
        const preparedContent =
          writtenContent === undefined
            ? undefined
            : prepareChatContent(writtenContent);
        if (preparedContent?.error !== undefined)
          return { error: preparedContent.error };
        const content = preparedContent?.content;
        const { dictionary } = await findDictionaryEntry(
          key,
          variant,
          'dictionary:write'
        );
        if (!dictionary)
          throw new GenericError('DICTIONARY_NOT_FOUND', { key, variant });
        const { title, description, tags } = dictionary;
        const current = {
          key,
          variant,
          title,
          description,
          tags,
          content: mapDictionaryToAPI(dictionary).content,
        };
        return {
          preview: {
            diff: formatDiff(current, {
              ...current,
              ...metadata,
              ...(content !== undefined && { content }),
            }),
          },
          apply: async () =>
            summarizeDictionary(
              await dictionaryService.updateDictionaryById(dictionary.id, {
                ...metadata,
                ...(content !== undefined && {
                  content: new Map(dictionary.content).set(
                    dictionaryService.incrementVersion(dictionary),
                    { content }
                  ),
                }),
              })
            ),
        };
      }
    ),

    delete_dictionary: changeTool(
      'dictionary:admin',
      'delete_dictionary',
      'Delete a dictionary entry. Omit variant for the default entry.',
      dictionaryTarget,
      async ({ key, variant }) => {
        const { dictionary } = await findDictionaryEntry(
          key,
          variant,
          'dictionary:admin'
        );
        if (!dictionary)
          throw new GenericError('DICTIONARY_NOT_FOUND', { key, variant });
        const { title, description } = dictionary;
        return {
          preview: {
            diff: formatDiff(
              {
                key,
                variant,
                title,
                description,
                content: mapDictionaryToAPI(dictionary).content,
              },
              undefined
            ),
          },
          apply: async () => {
            await dictionaryService.deleteDictionaryById(String(dictionary.id));
            return { success: true, key, variant };
          },
        };
      }
    ),

    get_project: sessionTool(
      'project:read',
      'Get the current project.',
      {},
      async () => {
        if (!project || !canReadProject(session, project)) return deny();
        return summarizeEntity(project);
      }
    ),

    list_projects: sessionTool(
      'project:read',
      'List accessible projects in the current organization.',
      pagination,
      async ({ page = 1, pageSize = 20 }) => {
        const projects = await projectService.findProjects(
          projectFilter(),
          (page - 1) * pageSize,
          pageSize
        );
        return {
          data: projects
            .filter((target) => canReadProject(session, target))
            .map(summarizeEntity),
          page,
          pageSize,
        };
      }
    ),

    update_project: changeTool(
      'project:write',
      'update_project',
      'Rename the current project.',
      nameField,
      async ({ name }) => {
        requireBrowserSession();
        if (
          !project ||
          !canReadProject(session, project) ||
          !hasPermission(
            roles,
            'project:write'
          )({
            ...session,
            targetProjectIds: [project.id],
          })
        )
          return deny();
        return {
          preview: { diff: formatDiff({ name: project.name }, { name }) },
          apply: async () =>
            summarizeEntity(
              await projectService.updateProjectById(project.id, { name })
            ),
        };
      }
    ),

    select_project: sessionTool(
      'project:read',
      'Select an accessible project in the current organization.',
      { projectId: objectIdSchema },
      async ({ projectId }) => {
        requireBrowserSession();
        const [target] = await projectService.findProjects(
          { ...projectFilter(), _id: projectId },
          0,
          1
        );
        if (!target || !canReadProject(session, target)) return deny();
        onAction?.({ type: 'select_project', projectId });
        return { success: true, projectId };
      }
    ),

    unselect_project: sessionTool(
      'project:read',
      'Clear the active project.',
      {},
      async () => {
        requireBrowserSession();
        onAction?.({ type: 'unselect_project' });
        return { success: true };
      }
    ),

    list_organizations: sessionTool(
      'organization:read',
      'List organizations the current user belongs to.',
      pagination,
      async ({ page = 1, pageSize = 20 }) => {
        if (session.authType === 'oauth2' && !organization) return deny();
        const filters = {
          membersIds: { $in: [user.id] },
          ...(session.authType === 'oauth2' && { _id: organization?.id }),
        };
        const organizations = await organizationService.findOrganizations(
          filters,
          (page - 1) * pageSize,
          pageSize
        );
        if (
          !hasPermission(
            roles,
            'organization:read'
          )({
            ...session,
            targetOrganizations: organizations,
          })
        )
          deny();
        return {
          data: organizations.map(summarizeEntity),
          total: await organizationService.countOrganizations(filters),
          page,
          pageSize,
        };
      }
    ),

    select_organization: sessionTool(
      'organization:read',
      'Select an organization you belong to.',
      { organizationId: objectIdSchema },
      async ({ organizationId }) => {
        requireBrowserSession();
        const [target] = await organizationService.findOrganizations(
          { _id: organizationId, membersIds: { $in: [user.id] } },
          0,
          1
        );
        if (
          !target ||
          !hasPermission(
            roles,
            'organization:read'
          )({
            ...session,
            targetOrganizations: [target],
          })
        )
          deny();
        onAction?.({ type: 'select_organization', organizationId });
        return { success: true, organizationId };
      }
    ),

    unselect_organization: sessionTool(
      'organization:read',
      'Clear the active organization.',
      {},
      async () => {
        requireBrowserSession();
        onAction?.({ type: 'unselect_organization' });
        return { success: true };
      }
    ),

    get_organization: sessionTool(
      'organization:read',
      'Get the current organization.',
      {},
      async () => summarizeEntity(getOrganization('organization:read'))
    ),

    update_organization: changeTool(
      'organization:write',
      'update_organization',
      'Rename the current organization.',
      nameField,
      async ({ name }) => {
        const target = getOrganization('organization:write');
        return {
          preview: { diff: formatDiff({ name: target.name }, { name }) },
          apply: async () =>
            summarizeEntity(
              await organizationService.updateOrganizationById(target.id, {
                name,
              })
            ),
        };
      }
    ),

    list_tags: sessionTool(
      'tag:read',
      'List tags of the current project.',
      pagination,
      async ({ page = 1, pageSize = 20 }) => {
        const filters = getTagScope();
        checkTags('tag:read', [filters]);
        const tags = await tagService.findTags(
          filters,
          (page - 1) * pageSize,
          pageSize
        );
        checkTags('tag:read', tags);
        return {
          data: tags.map(summarizeTag),
          total: await tagService.countTags(filters),
          page,
          pageSize,
        };
      }
    ),

    get_tag: sessionTool(
      'tag:read',
      'Read a project tag by key.',
      { key: z.string() },
      async ({ key }) => summarizeTag(await findTag(key, 'tag:read'))
    ),

    create_tag: changeTool(
      'tag:admin',
      'create_tag',
      'Create a tag in the current project.',
      tagFields,
      async (fields) => {
        const scope = getTagScope();
        checkTags('tag:admin', [scope]);
        return {
          preview: { diff: formatDiff(undefined, fields) },
          apply: async () =>
            summarizeTag(
              await tagService.createTag({
                ...fields,
                ...scope,
                creatorId: user.id,
              })
            ),
        };
      }
    ),

    update_tag: changeTool(
      'tag:write',
      'update_tag',
      'Update a project tag by key.',
      tagFields,
      async ({ key, ...fields }) => {
        const tag = await findTag(key, 'tag:write');
        const current = summarizeTag(tag);
        return {
          preview: { diff: formatDiff(current, { ...current, ...fields }) },
          apply: async () =>
            summarizeTag(await tagService.updateTagById(tag.id, fields)),
        };
      }
    ),

    delete_tag: changeTool(
      'tag:admin',
      'delete_tag',
      'Delete a project tag by key.',
      { key: z.string() },
      async ({ key }) => {
        const tag = await findTag(key, 'tag:admin');
        return {
          preview: { diff: formatDiff(summarizeTag(tag), undefined) },
          apply: async () => {
            await tagService.deleteTagById(tag.id);
            return { success: true, key };
          },
        };
      }
    ),

    get_user: sessionTool('user:read', 'Get your profile.', {}, async () => {
      if (
        !hasPermission(roles, 'user:read')({ ...session, targetUsers: [user] })
      )
        deny();
      return { ...summarizeEntity(user), email: user.email };
    }),

    update_user: changeTool(
      'user:write',
      'update_user',
      'Update your display name.',
      nameField,
      async ({ name }) => {
        const target = await userService.getUserById(user.id);
        if (
          !target ||
          !hasPermission(
            roles,
            'user:write'
          )({ ...session, targetUsers: [target] })
        )
          return deny();
        return {
          preview: { diff: formatDiff({ name: target.name }, { name }) },
          apply: async () => {
            const updated = await userService.updateUserById(user.id, { name });
            return { ...summarizeEntity(updated), email: updated.email };
          },
        };
      }
    ),

    navigate_to: tool({
      description: 'Open a page of the dashboard using its local path.',
      inputSchema: shapeToJsonSchema({ path: z.string() }),
      execute: async (input) =>
        runTool(async () => {
          const { path } = z.object({ path: z.string() }).parse(input);
          if (!/^\/(?!\/)/.test(path) || /[\\\s]/.test(path)) deny();
          onAction?.({ type: 'navigate', path });
          return { success: true, path };
        }),
    }),

    invalidate_queries: tool({
      description: 'Refresh the dashboard after a write.',
      inputSchema: shapeToJsonSchema({}),
      execute: async () => {
        onAction?.({ type: 'invalidate_queries' });
        return JSON.stringify({ success: true });
      },
    }),
  };
};

/**
 * Applies a change the user approved. It goes through the same tool as the
 * proposal: its arguments and the permissions of the user are checked again.
 *
 * @param options - Session of the chat and actions on the dashboard.
 * @param approvedChange - Change sent back by the dashboard.
 * @returns Result or error of the tool, as text for the model.
 */
export const applyApprovedChange = async (
  options: Omit<SessionToolsOptions, 'isApproved'>,
  { tool: name, input, scope }: ApprovedChange
): Promise<string> => {
  if (scope !== getApprovalScope(options.session)) {
    return JSON.stringify({
      error: 'CONTEXT_CHANGED',
      message:
        'The user moved to another project or environment since the proposal.',
    });
  }

  const tools = createSessionTools({ ...options, isApproved: true });
  const execute = Object.hasOwn(tools, name) ? tools[name]?.execute : undefined;

  if (!execute) return JSON.stringify({ error: 'UNKNOWN_TOOL' });

  return (await execute(input, {
    toolCallId: name,
    messages: [],
    context: {},
  })) as string;
};
