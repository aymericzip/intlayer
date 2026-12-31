import type { CliSessionScope } from '@intlayer/backend-contract/cliSessionToken';
import type { Locale } from '@intlayer/types/allLocales';
import { getProjectLocales } from '@utils/projectLocales';
import type { AnalyticsRollup } from '@/types/analytics.types';
import type { Dictionary, DictionaryAPI } from '@/types/dictionary.types';
import type { Experiment } from '@/types/experiment.types';
import type { Flag } from '@/types/flag.types';
import type { GlossaryTermAPI } from '@/types/glossary.types';
import type { Organization, OrganizationAPI } from '@/types/organization.types';
import type {
  EnvironmentAPI,
  Project,
  ProjectAPI,
} from '@/types/project.types';
import type { SessionContext } from '@/types/session.types';
import type { Tag, TagAPI } from '@/types/tag.types';
import type { User, UserAPI } from '@/types/user.types';

/**
 * A named grouping of privileges (e.g. `"org_admin"`).
 * Users are *granted* one or more Roles.
 */
export type Roles =
  | 'user'
  | 'admin'
  | 'org_admin'
  | 'org_user'
  | 'project_admin'
  | 'project_user'
  | 'project_reviewer';

/**
 * An atomic operation that can be performed on a resource.
 * - **read**: view or list
 * - **write**: create or update
 * - **admin**: delete or change permissions
 */
export type Action = 'read' | 'write' | 'admin';

/**
 * A first‑class entity in your domain model that you want to protect.
 */
export type Resource = {
  /** Audience and content analytics of a project, and its saved funnels. */
  analytics: AnalyticsRollup;
  organization: Organization;
  project: Project;
  dictionary: Dictionary;
  tag: Tag;
  /** Terms the AI translations of the session project follow. */
  glossary: GlossaryTermAPI;
  /** Feature flags of the session project environment. */
  flag: Flag;
  /** Experiments (A/B tests) of the session project environment. */
  experiment: Experiment;
  user: User;
  /** Tables of Intlayer Database: schemas, versions, migrations, storage. */
  databaseSchema: DatabaseTableTarget;
  /** Records of Intlayer Database tables. */
  databaseRecord: DatabaseRecordTarget;
};

/** Table targeted by a `databaseSchema:*` check. */
export type DatabaseTableTarget = {
  projectId: string;
  /** `null` for production. */
  environmentId: string | null;
  name: string;
};

/** Record targeted by a `databaseRecord:*` check. */
export type DatabaseRecordTarget = {
  table: string;
  recordId?: string;
};

/**
 * A literal string combining a Resource and an Action, e.g. `"project:write"`.
 * This is the *unit* checked at runtime in your middleware.
 */
export type Permission = `${keyof Resource}:${Action}`;

type CheckPrivilege = (
  args: any
) => boolean | undefined | Promise<boolean> | Promise<undefined>;

type RolePolicy = Record<Roles, Partial<Record<Permission, CheckPrivilege>>>;

/** Whether the session user administers the session project. */
const isSessionProjectAdmin = ({ project, user }: SessionContext): boolean =>
  Boolean(project?.adminsIds?.map(String).includes(String(user?.id)));

/** Whether the session user is a member of the session project. */
const isSessionProjectMember = ({ project, user }: SessionContext): boolean =>
  Boolean(project?.membersIds?.map(String).includes(String(user?.id)));

/** Whether the session user reviews the session project. */
const isSessionProjectViewer = ({ project, user }: SessionContext): boolean =>
  Boolean(project?.viewersIds?.map(String).includes(String(user?.id)));

/** Whether the session project belongs to the session organization. */
const isSessionProjectInOrganization = ({
  organization,
  project,
}: SessionContext): boolean =>
  Boolean(project) &&
  String(project?.organizationId) === String(organization?.id);

/**
 * Whether the session environment is production: no environment selected, or
 * the default one (spec §5.6).
 *
 * @param environment - Environment of the session.
 */
export const isProductionEnvironment = (
  environment: Pick<EnvironmentAPI, 'isDefault'> | null | undefined
): boolean => !environment || environment.isDefault;

/**
 * Target of a `databaseRecord:write` check by a reviewer: the write only
 * touches translatable values outside the source locale, or triggers
 * Auto-fill (spec §10.2.3, note 4). Computed by the controller.
 */
export type DatabaseTranslationOnlyTarget = {
  targetTranslationsOnly?: boolean;
};

/**
 * Target of a `dictionary:write` or `glossary:write` check: the write only
 * touches translations, in the given locales. Absent for any other write (creation, structure,
 * metadata). Computed by the controller.
 */
export type DictionaryTranslationsTarget = {
  translatedLocales?: string[];
};

/** Whether the member is not limited to other locales than the written ones. */
const isWithinAllowedLocales = ({
  allowedLocales,
  translatedLocales,
}: SessionContext & DictionaryTranslationsTarget): boolean =>
  !allowedLocales ||
  Boolean(
    translatedLocales?.every((locale) =>
      allowedLocales.includes(locale as Locale)
    )
  );

/** Whether a reviewer only writes translations of the locales they are given. */
const isReviewerTranslation = (
  context: SessionContext & DictionaryTranslationsTarget
): boolean =>
  !context.isDemo &&
  isSessionProjectViewer(context) &&
  Boolean(context.translatedLocales) &&
  !context.translatedLocales?.includes(
    getProjectLocales(context).defaultLocale
  ) &&
  isWithinAllowedLocales(context);

export const ROLE_POLICY = {
  admin: {
    'organization:read': () => true,
    'organization:write': () => true,
    'organization:admin': () => true,
    'project:read': () => true,
    'project:write': () => true,
    'project:admin': () => true,
    'dictionary:read': () => true,
    'dictionary:write': () => true,
    'dictionary:admin': () => true,
    'tag:read': () => true,
    'tag:write': () => true,
    'tag:admin': () => true,
    'user:read': () => true,
    'user:write': () => true,
    'user:admin': () => true,
    'analytics:read': () => true,
    // The Intlayer team sees the tables, never the records of its customers
    'databaseSchema:read': () => true,
    // Read only: switching a customer flag is never a support action
    'flag:read': () => true,
    'glossary:read': () => true,
    'experiment:read': () => true,
  },
  user: {
    'user:read': ({
      user,
      targetUsers,
    }: SessionContext & { targetUsers: (User | UserAPI)[] }) =>
      targetUsers.every(
        (targetUser) =>
          String(targetUser.id) === String(user?.id) &&
          targetUser.email === user?.email
      ),
    'user:write': ({
      user,
      targetUsers,
    }: SessionContext & { targetUsers: (User | UserAPI)[] }) =>
      targetUsers.every(
        (targetUser) =>
          String(targetUser.id) === String(user?.id) &&
          targetUser.email === user?.email
      ),
    'user:admin': ({
      user,
      targetUsers,
    }: SessionContext & { targetUsers: (User | UserAPI)[] }) =>
      targetUsers.every(
        (targetUser) =>
          String(targetUser.id) === String(user?.id) &&
          targetUser.email === user?.email
      ),
    'organization:read': ({
      user,
      targetOrganizations,
    }: SessionContext & {
      targetOrganizations: (Organization | OrganizationAPI)[];
    }) =>
      targetOrganizations.every((organization) =>
        organization?.membersIds?.map(String).includes(String(user?.id))
      ),
  },
  org_admin: {
    'organization:read': ({
      organization,
      targetOrganizations,
    }: SessionContext & {
      targetOrganizations: (Organization | OrganizationAPI)[];
    }) =>
      targetOrganizations.every(
        (targetOrg) => String(targetOrg.id) === String(organization?.id)
      ),
    'organization:write': ({
      organization,
      targetOrganizations,
    }: SessionContext & {
      targetOrganizations: (Organization | OrganizationAPI)[];
    }) =>
      targetOrganizations.every(
        (targetOrg) => String(targetOrg.id) === String(organization?.id)
      ),
    'organization:admin': ({
      organization,
      targetOrganizations,
    }: SessionContext & {
      targetOrganizations: (Organization | OrganizationAPI)[];
    }) =>
      targetOrganizations.every(
        (targetOrg) => String(targetOrg.id) === String(organization?.id)
      ),

    'project:read': ({ organization, project }: SessionContext) =>
      String(project?.organizationId) === String(organization?.id),
    'project:write': ({ organization, project }: SessionContext) =>
      String(project?.organizationId) === String(organization?.id),
    'project:admin': ({ organization, project }: SessionContext) =>
      String(project?.organizationId) === String(organization?.id),

    'tag:read': ({ organization, project }: SessionContext) =>
      String(project?.organizationId) === String(organization?.id),
    'tag:write': ({ organization, project }: SessionContext) =>
      String(project?.organizationId) === String(organization?.id),
    'tag:admin': ({ organization, project }: SessionContext) =>
      String(project?.organizationId) === String(organization?.id),

    'analytics:read': ({ organization, project }: SessionContext) =>
      String(project?.organizationId) === String(organization?.id),
    'analytics:write': isSessionProjectInOrganization,
    'analytics:admin': isSessionProjectInOrganization,

    'dictionary:read': isSessionProjectInOrganization,
    'dictionary:write': isSessionProjectInOrganization,
    'dictionary:admin': isSessionProjectInOrganization,

    'glossary:read': isSessionProjectInOrganization,
    'glossary:write': isSessionProjectInOrganization,
    'glossary:admin': isSessionProjectInOrganization,

    // Frees the storage quota of the organization without reading records
    'databaseSchema:read': isSessionProjectInOrganization,
    'databaseSchema:admin': isSessionProjectInOrganization,

    'flag:read': isSessionProjectInOrganization,
    'flag:write': isSessionProjectInOrganization,
    'flag:admin': isSessionProjectInOrganization,

    'experiment:read': isSessionProjectInOrganization,
    'experiment:write': isSessionProjectInOrganization,
    'experiment:admin': isSessionProjectInOrganization,

    'user:write': ({
      organization,
      targetUsers,
    }: SessionContext & { targetUsers: (User | UserAPI)[] }) =>
      targetUsers.every((targetUser) =>
        organization?.membersIds?.map(String).includes(String(targetUser?.id))
      ),
  },
  org_user: {
    'organization:read': ({
      organization,
      targetOrganizations,
    }: SessionContext & {
      targetOrganizations: (Organization | OrganizationAPI)[];
    }) =>
      targetOrganizations.every(
        (targetOrg) => String(targetOrg.id) === String(organization?.id)
      ),

    'project:read': ({
      user,
      targetProjects,
    }: SessionContext & {
      targetProjects: (Project | ProjectAPI)[];
    }) =>
      targetProjects?.every(
        (project) =>
          project?.membersIds?.map(String).includes(String(user?.id)) ||
          // Reviewers open the project to review it
          project?.viewersIds?.map(String).includes(String(user?.id))
      ),

    'user:read': ({
      organization,
      targetUsers,
    }: SessionContext & { targetUsers: (User | UserAPI)[] }) =>
      targetUsers.every((targetUser) =>
        organization?.membersIds?.map(String).includes(String(targetUser?.id))
      ),
  },
  project_admin: {
    'project:read': ({
      project,
      targetProjectIds,
    }: SessionContext & {
      targetProjectIds?: (Project | ProjectAPI)['id'][];
    }) =>
      targetProjectIds?.every(
        (projectId) => String(project?.id) === String(projectId)
      ),
    'project:write': ({
      project,
      targetProjectIds,
    }: SessionContext & {
      targetProjectIds?: (Project | ProjectAPI)['id'][];
    }) =>
      targetProjectIds?.every(
        (projectId) => String(project?.id) === String(projectId)
      ),
    'project:admin': ({
      project,
      targetProjectIds,
    }: SessionContext & {
      targetProjectIds?: (Project | ProjectAPI)['id'][];
    }) =>
      targetProjectIds?.every(
        (projectId) => String(project?.id) === String(projectId)
      ),

    'tag:read': ({
      project,
      targetTags,
    }: SessionContext & { targetTags: Pick<Tag | TagAPI, 'projectId'>[] }) =>
      targetTags.every((tag) => String(project?.id) === String(tag?.projectId)),
    'tag:write': ({
      project,
      targetTags,
    }: SessionContext & { targetTags: Pick<Tag | TagAPI, 'projectId'>[] }) =>
      targetTags.every((tag) => String(project?.id) === String(tag?.projectId)),
    'tag:admin': ({
      project,
      targetTags,
    }: SessionContext & { targetTags: Pick<Tag | TagAPI, 'projectId'>[] }) =>
      targetTags.every((tag) => String(project?.id) === String(tag?.projectId)),

    'user:write': ({
      project,
      targetUsers,
    }: SessionContext & { targetUsers: (User | UserAPI)[] }) =>
      targetUsers.every((targetUser) =>
        project?.membersIds?.map(String).includes(String(targetUser?.id))
      ),

    'dictionary:read': ({ project, user }: SessionContext) =>
      project?.adminsIds?.map(String).includes(String(user?.id)),
    'dictionary:write': ({ project, user }: SessionContext) =>
      project?.adminsIds?.map(String).includes(String(user?.id)),
    'dictionary:admin': ({ project, user }: SessionContext) =>
      project?.adminsIds?.map(String).includes(String(user?.id)),

    'analytics:read': ({ project, user }: SessionContext) =>
      project?.adminsIds?.map(String).includes(String(user?.id)),
    'analytics:write': isSessionProjectAdmin,
    // Deleting the collected data
    'analytics:admin': isSessionProjectAdmin,

    'databaseSchema:read': isSessionProjectAdmin,
    'databaseSchema:write': isSessionProjectAdmin,
    'databaseSchema:admin': isSessionProjectAdmin,
    'databaseRecord:read': isSessionProjectAdmin,
    'databaseRecord:write': isSessionProjectAdmin,
    'databaseRecord:admin': isSessionProjectAdmin,

    'glossary:read': isSessionProjectAdmin,
    'glossary:write': isSessionProjectAdmin,
    'glossary:admin': isSessionProjectAdmin,

    'flag:read': isSessionProjectAdmin,
    'flag:write': isSessionProjectAdmin,
    'flag:admin': isSessionProjectAdmin,

    'experiment:read': isSessionProjectAdmin,
    'experiment:write': isSessionProjectAdmin,
    'experiment:admin': isSessionProjectAdmin,
  },
  project_user: {
    'project:read': ({ user, organization, project }: SessionContext) =>
      String(organization?.id) === String(project?.organizationId) &&
      organization?.membersIds?.map(String).includes(String(user?.id)) &&
      project?.membersIds?.map(String).includes(String(user?.id)),

    'dictionary:read': ({
      user,
      project,
      targetDictionaries,
    }: SessionContext & {
      targetDictionaries: Pick<Dictionary | DictionaryAPI, 'projectIds'>[];
    }) =>
      project?.membersIds?.map(String).includes(String(user?.id)) &&
      targetDictionaries.every((dictionary) =>
        dictionary?.projectIds?.map(String).includes(String(project?.id))
      ),
    // Limited to some locales, a member only writes their translations
    'dictionary:write': (
      context: SessionContext & DictionaryTranslationsTarget
    ) => isSessionProjectMember(context) && isWithinAllowedLocales(context),

    'glossary:read': isSessionProjectMember,
    'glossary:write': (
      context: SessionContext & DictionaryTranslationsTarget
    ) => isSessionProjectMember(context) && isWithinAllowedLocales(context),

    'tag:read': ({
      project,
      targetTags,
      user,
    }: SessionContext & {
      targetTags: Pick<Tag | TagAPI, 'projectId'>[];
    }) =>
      project?.membersIds?.map(String).includes(String(user?.id)) &&
      targetTags.every((tag) => String(project?.id) === String(tag?.projectId)),
    'tag:write': ({
      project,
      targetTags,
      user,
    }: SessionContext & {
      targetTags: Pick<Tag | TagAPI, 'projectId'>[];
    }) =>
      project?.membersIds?.map(String).includes(String(user?.id)) &&
      targetTags.every((tag) => String(project?.id) === String(tag?.projectId)),

    'user:read': ({
      project,
      targetUsers,
    }: SessionContext & { targetUsers: (User | UserAPI)[] }) =>
      targetUsers.every((targetUser) =>
        project?.membersIds?.map(String).includes(String(targetUser?.id))
      ),

    'analytics:read': ({ user, project }: SessionContext) =>
      project?.membersIds?.map(String).includes(String(user?.id)),
    // Saving, changing and deleting funnels
    'analytics:write': isSessionProjectMember,

    'databaseSchema:read': isSessionProjectMember,
    // The development loop: pushing schemas anywhere but production
    'databaseSchema:write': (context: SessionContext) =>
      isSessionProjectMember(context) &&
      !isProductionEnvironment(context.environment),
    'databaseRecord:read': isSessionProjectMember,
    'databaseRecord:write': isSessionProjectMember,

    // Switching a flag, production included, is the point of a flag (spec D8)
    'flag:read': isSessionProjectMember,
    'flag:write': isSessionProjectMember,

    // Setting up and running experiments; promoting a winner is admin only
    'experiment:read': isSessionProjectMember,
    'experiment:write': isSessionProjectMember,
  },
  project_reviewer: {
    'project:read': ({ user, project }: SessionContext) =>
      (project as any)?.viewersIds?.map(String).includes(String(user?.id)),
    'dictionary:read': ({ user, project }: SessionContext) =>
      (project as any)?.viewersIds?.map(String).includes(String(user?.id)),
    // Translations only, never the source locale
    'dictionary:write': isReviewerTranslation,
    'glossary:read': isSessionProjectViewer,
    'glossary:write': isReviewerTranslation,
    'tag:read': () => true,
    // Read-only demo / reviewer access includes the audience dashboard.
    'analytics:read': ({ user, project }: SessionContext) =>
      (project as any)?.viewersIds?.map(String).includes(String(user?.id)),

    'databaseSchema:read': isSessionProjectViewer,
    'databaseRecord:read': isSessionProjectViewer,
    'flag:read': isSessionProjectViewer,
    'experiment:read': isSessionProjectViewer,
    'databaseRecord:write': (
      context: SessionContext & DatabaseTranslationOnlyTarget
    ) =>
      // The demo account is shared by every visitor: strictly read-only
      !context.isDemo &&
      isSessionProjectViewer(context) &&
      context.targetTranslationsOnly === true,
  },
} as const satisfies RolePolicy;

export const getSessionRoles = (session?: SessionContext | null): Roles[] => {
  const { user, organization, project } = session ?? {};

  const roles: Roles[] = [];

  if (!user) {
    return roles;
  }

  roles.push('user');

  const isUserAdmin = user.role === 'admin';

  if (isUserAdmin) {
    roles.push('admin');
  }

  if (!organization) {
    return roles;
  }

  const isOrganizationAdmin = organization.adminsIds
    ?.map(String)
    .includes(String(user?.id));

  if (isOrganizationAdmin) {
    roles.push('org_admin');
  }

  const isOrganizationMember = organization.membersIds
    ?.map(String)
    .includes(String(user?.id));

  if (isOrganizationMember) {
    roles.push('org_user');
  }

  if (!project) {
    return roles;
  }

  const isProjectAdmin = project.adminsIds
    ?.map(String)
    .includes(String(user?.id));

  if (isProjectAdmin) {
    roles.push('project_admin');
  }

  const isProjectMember = project?.membersIds
    ?.map(String)
    .includes(String(user?.id));

  if (isProjectMember) {
    roles.push('project_user');
  }

  const isProjectReviewer = (project as any)?.viewersIds
    ?.map(String)
    .includes(String(user?.id));

  if (isProjectReviewer) {
    roles.push('project_reviewer');
  }

  return roles;
};

export const computeEffectivePermission = (roles: Roles[]): Permission[] =>
  Array.from(
    new Set(
      roles.flatMap((role) => Object.keys(ROLE_POLICY[role]) as Permission[])
    )
  );

/** Every permission some role can hold. */
export const ALL_PERMISSIONS: Permission[] = computeEffectivePermission(
  Object.keys(ROLE_POLICY) as Roles[]
);

/**
 * Whether a permission opens Intlayer Database (`databaseSchema:*`,
 * `databaseRecord:*`).
 *
 * @param permission - Permission to check.
 */
export const isDatabasePermission = (permission: Permission): boolean =>
  permission.startsWith('databaseSchema:') ||
  permission.startsWith('databaseRecord:');

/**
 * Permissions a CLI session token keeps, whatever the roles of its user.
 * A limited token cannot manage accounts, and one limited to a project cannot
 * manage the organization either.
 *
 * @param scope - Scope of the token.
 */
export const getCliSessionPermissions = (
  scope: CliSessionScope
): Permission[] =>
  ALL_PERMISSIONS.filter((permission) => {
    const [resource, action] = permission.split(':');

    if (scope === 'user' || action === 'read') return true;
    if (resource === 'user') return false;

    return scope === 'organization' || resource !== 'organization';
  });

type CliSessionScopeTargets = SessionContext & {
  targetOrganizations?: (Organization | OrganizationAPI)[];
  targetProjects?: (Project | ProjectAPI)[];
  targetProjectIds?: (Project | ProjectAPI)['id'][];
};

/** Whether the targets of a check are those a CLI session token is limited to. */
const isWithinCliSessionScope = ({
  session,
  organization,
  project,
  targetOrganizations = [],
  targetProjects = [],
  targetProjectIds = [],
}: CliSessionScopeTargets): boolean => {
  const scope = session?.cliSessionScope ?? 'user';

  if (scope === 'user') return true;

  const isInOrganization =
    targetOrganizations.every(
      ({ id }) => String(id) === String(organization?.id)
    ) &&
    targetProjects.every(
      ({ organizationId }) =>
        String(organizationId) === String(organization?.id)
    );

  if (scope === 'organization' || !isInOrganization) return isInOrganization;

  return [...targetProjects.map(({ id }) => id), ...targetProjectIds].every(
    (projectId) => String(projectId) === String(project?.id)
  );
};

/**
 * Permissions of an access key created before grants were enforced: its
 * creator's permissions, without database or experiment access (spec
 * §10.2.1, finding 3), the accounts of the users nor the deletion of the
 * analytics. Those go to keys whose grants list them explicitly.
 */
export const LEGACY_ACCESS_KEY_PERMISSIONS: Permission[] =
  ALL_PERMISSIONS.filter(
    (permission) =>
      !isDatabasePermission(permission) &&
      !permission.startsWith('experiment:') &&
      permission !== 'user:admin' &&
      permission !== 'analytics:admin'
  );

/** Rights that write every locale, refused to a key limited to some. */
const LOCALE_WIDE_PERMISSIONS: readonly Permission[] = [
  'dictionary:write',
  'dictionary:admin',
  'glossary:write',
  'glossary:admin',
];

/**
 * Removes the dictionary and glossary write access of an access key limited
 * to some locales: a key pushes whole dictionaries, so it needs every locale.
 *
 * @param permissions - Permissions or grants of the key.
 * @param allowedLocales - Locales of the key, `null` when unrestricted.
 */
export const restrictAccessKeyPermissions = (
  permissions: Permission[],
  allowedLocales: Locale[] | null | undefined
): Permission[] =>
  allowedLocales
    ? permissions.filter(
        (permission) => !LOCALE_WIDE_PERMISSIONS.includes(permission)
      )
    : permissions;

/**
 * Intersect two permission lists
 * @param permissionList1 - The first permission list
 * @param permissionList2 - The second permission list
 * @returns The intersection of the two permission lists (only permissions present in both)
 */
export const intersectPermissions = (
  permissions1: Permission[],
  permissions2: Permission[]
): Permission[] =>
  permissions1.filter((permission) => permissions2.includes(permission));

type PermissionResult<
  R extends Roles,
  P extends Permission,
> = (typeof ROLE_POLICY)[R] extends infer RolePerms
  ? RolePerms extends Record<string, (args: any) => any>
    ? P extends keyof RolePerms
      ? RolePerms[P] extends undefined
        ? never
        : RolePerms[P]
      : never
    : never
  : never;

export const hasPermission = <P extends Permission>(
  roles: Roles[],
  permission: P
): PermissionResult<Roles, P> => {
  const rolesCheck: any = roles.map(
    (role) =>
      ROLE_POLICY[role]?.[
        permission as keyof (typeof ROLE_POLICY)[typeof role]
      ] ?? (() => false)
  ) as unknown as PermissionResult<Roles, P>[];

  return ((args: any) => {
    // A session carries its effective permissions: the role permissions,
    // narrowed to the access key grants for OAuth2 sessions. A permission the
    // session was not granted is denied whatever the role policy says.
    const grantedPermissions: Permission[] | undefined = args?.permissions;

    if (
      Array.isArray(grantedPermissions) &&
      !grantedPermissions.includes(permission)
    ) {
      return false;
    }

    if (!isWithinCliSessionScope(args ?? {})) return false;

    return rolesCheck.some((check: any) => check(args));
  }) as any;
};
