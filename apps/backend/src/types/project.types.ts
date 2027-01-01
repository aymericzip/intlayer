import type { Locale } from '@intlayer/types/allLocales';
import type { IntlayerConfig } from '@intlayer/types/config';
import type { Token } from '@node-oauth/oauth2-server';
import type { RenameId } from '@utils/mongoDB/types';
import type { Permission } from '@utils/permissions';
import type { Document, Model, ObjectIdToString, Types } from 'mongoose';
import type { Organization, OrganizationAPI } from './organization.types';
import type { User, UserAPI } from './user.types';

export type ProjectCreationData = {
  name: Project['name'];
};

export type EnvironmentData = {
  name: string;
  isDefault: boolean;
  configuration?: ProjectConfiguration;
};

export type Environment = EnvironmentData & {
  id: Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
};

export type EnvironmentAPI = ObjectIdToString<Environment>;

type ProjectConfigInternationalization = Partial<
  Pick<IntlayerConfig['internationalization'], 'locales' | 'defaultLocale'>
>;

/**
 * Project settings stored under `editor`, the shape every CLI version pushes:
 * `auth.applicationURL` and `studio.url` of the configuration.
 */
type ProjectConfigEditor = {
  applicationURL?: IntlayerConfig['auth']['applicationURL'];
  otherApplicationURLs?: IntlayerConfig['auth']['otherApplicationURLs'];
  cmsURL?: IntlayerConfig['studio']['url'];
};

type ProjectConfigAI = Partial<IntlayerConfig['ai']> & {
  apiKey?: string;
  apiKeyConfigured?: boolean;
  /** `false` runs AI calls on the plan credits instead of the own key. */
  isOwnAPIKeyEnabled?: boolean;
};

export type Webhook = {
  id?: string;
  name: string;
  url: string;
  enabled: boolean;
  secret?: string;
};

export type ProjectConfigCI = {
  autoTriggerBuilds?: boolean;
  /** Commit CMS edits of `hybrid` dictionaries back to their `.content` file */
  autoCommitDictionaries?: boolean;
  /**
   * Send the source component of compiler-extracted dictionaries, read from
   * the repository, to the AI as translation context (missing = on)
   */
  includeComponentContext?: boolean;
  webhooks?: Webhook[];
};

/** `analytics.auth` of the configuration, with a list of issuers. */
export type ProjectAnalyticsAuth = {
  jwt?: { jwksURL: string; issuer: string; audience: string }[];
};

export type ProjectConfiguration = {
  internationalization?: ProjectConfigInternationalization;
  editor?: ProjectConfigEditor;
  ai?: ProjectConfigAI;
  studio?: { backendURL?: string };
  liveContent?: { enabled?: boolean; url?: string };
  analytics?: {
    enabled?: boolean;
    /** Domains of the locales, from `routing.domains`. */
    domains?: string[];
    auth?: ProjectAnalyticsAuth;
  };
};

export type RepositoryProvider =
  | 'github'
  | 'gitlab'
  | 'bitbucket'
  | 'codeberg'
  | 'gitee';

export type BaseRepository = {
  provider: RepositoryProvider;
  owner: string;
  repository: string;
  branch: string;
  url: string;
  configFilePath: string;
  /** Repo-scoped OAuth token used for CI operations (write access to the repo) */
  token?: string;
};

export type GitHubRepository = BaseRepository & {
  provider: 'github';
  installationId?: number;
};

export type GitLabRepository = BaseRepository & {
  provider: 'gitlab';
  projectId?: number;
  /** Custom GitLab instance URL (e.g., https://gitlab.company.com) */
  instanceUrl?: string;
};

export type BitbucketRepository = BaseRepository & {
  provider: 'bitbucket';
  workspace: string;
};

/** Codeberg (Forgejo) repository: addressed by `owner/repository`. */
export type CodebergRepository = BaseRepository & {
  provider: 'codeberg';
};

/** Gitee repository: addressed by `owner/repository` (namespace/path). */
export type GiteeRepository = BaseRepository & {
  provider: 'gitee';
};

export type RepositoryConnection =
  | GitHubRepository
  | GitLabRepository
  | BitbucketRepository
  | CodebergRepository
  | GiteeRepository;

export type ProjectData = {
  organizationId: Organization['id'];
  name: string;
  membersIds: User['id'][];
  adminsIds: User['id'][];
  viewersIds?: User['id'][];
  /** Granular per-member access constraints, additive overlay on the role system. */
  memberAccess?: ProjectMemberGranularAccess[];
  creatorId: User['id'];
  /** Latest CLI defaults, independent of edits to project settings. */
  sidebarSections?: {
    database: boolean;
    variants: boolean;
    flags: boolean;
    experiments?: boolean;
    editor?: boolean;
    analytics?: boolean;
    /** Changes with the values: Studio then drops the choices of the users. */
    pushId: string;
  };
  /** Framework read by the last CLI push, or detected on the application URL. */
  framework?: string;
  /** The CLI read `framework` from `package.json`: wins over a detected one. */
  isFrameworkDeclared?: boolean;
  configuration?: ProjectConfiguration;
  repository?: RepositoryConnection;
  webhooks?: ProjectConfigCI;
  autoFill?: boolean;
  /** Screenshot of the application URL, generated automatically when applicationURL is set */
  imageUrl?: string;
  /** Last capture of the application URL, successful or not. */
  applicationCheckedAt?: Date;
  environments?: Environment[];
};

export type AccessKeyData = {
  name: string;
  grants: string[];
  expiresAt?: Date;
  /** null = unrestricted (all environments). null item in array = production env. */
  allowedEnvironmentIds?: (string | null)[] | null;
  /** null = unrestricted (all locales). */
  allowedLocales?: Locale[] | null;
  /** Addresses and CIDR ranges the key works from. null = unrestricted. */
  allowedIpAddresses?: string[] | null;
};

export type OAuth2AccessData = AccessKeyData & {
  /**
   * When true, `grants` narrows the creator's permissions on every request.
   * Keys created before grant enforcement are `false` until backfilled by
   * `scripts/backfill-access-key-grants.ts`, and keep the creator's full rights.
   */
  grantsEnforced?: boolean;
  clientId: string;
  clientSecret: string;
  accessToken: string[];
  userId: User['id'];
  /** When the "expires in 3 days" email was sent; unset until then. */
  expirationReminderSentAt?: Date;
  /** When the "has expired" email was sent; unset until then. */
  expirationNoticeSentAt?: Date;
};

export type OAuth2AccessContext = {
  accessToken: Token['accessToken'];
  user?: UserAPI;
  project?: ProjectAPI;
  organization?: OrganizationAPI;
  grants: Token['grants'];
  /** Access key grants enforced on the session, `undefined` for legacy keys. */
  permissions?: Permission[];
  allowedEnvironmentIds?: (string | null)[] | null;
  allowedLocales?: Locale[] | null;
  /** Public id (`clientId`) of the access key the token was issued for. */
  accessKeyId?: string;
};

/**
 * Granular per-member access constraints, overlaid on top of the member's role.
 * null = unrestricted; [] = no access; array = restricted to listed items.
 */
export type ProjectMemberGranularAccess = {
  userId: Types.ObjectId;
  allowedEnvironmentIds: (Types.ObjectId | null)[] | null;
  allowedLocales: Locale[] | null;
};

export type ProjectMemberGranularAccessAPI =
  ObjectIdToString<ProjectMemberGranularAccess>;

export type OAuth2Access = OAuth2AccessData & {
  id: Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
};

export type OAuth2AccessAPI = ObjectIdToString<OAuth2Access>;

export type Project = ProjectData & {
  id: Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
  oAuth2Access: OAuth2Access[];
};

export type ProjectAPI = ObjectIdToString<Project>;

export type ProjectSchema = RenameId<Project>;
export type ProjectModelType = Model<Project>;
export type ProjectDocument = Document<unknown, {}, Project> & Project;
