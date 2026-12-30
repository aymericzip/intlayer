import type { CliSessionScope } from '@intlayer/backend-contract/cliSessionToken';
import type { Locale } from '@intlayer/types/allLocales';
import type { OmitId, RenameId } from '@utils/mongoDB/types';
import type { Permission, Roles } from '@utils/permissions';
import type { Session as BetterAuthSession } from 'better-auth';
import type { Model, ObjectIdToString, Types } from 'mongoose';
import type { Organization, OrganizationAPI } from './organization.types';
import type {
  Environment,
  EnvironmentAPI,
  Project,
  ProjectAPI,
} from './project.types';
import type { User, UserAPI } from './user.types';

export type SessionData = OmitId<BetterAuthSession> & {
  id: Types.ObjectId;
  activeOrganizationId?: Organization['id'];
  activeProjectId?: Project['id'];
  activeEnvironmentId?: Environment['id'];
  locale?: Locale;
  /**
   * True when the context is stored on a CLI session token (`intlayer login`)
   * rather than on a browser session.
   */
  isCliSession?: boolean;
  /** What a CLI session token reaches. */
  cliSessionScope?: CliSessionScope;
};

export type SessionDataApi = ObjectIdToString<SessionData>;

export type SessionContext = {
  session?: SessionDataApi | null;
  user?: User | UserAPI | null;
  organization?: Organization | OrganizationAPI | null;
  project?: Project | ProjectAPI | null;
  environment?: EnvironmentAPI | null;
  authType?: 'session' | 'oauth2' | null;
  permissions?: Permission[]; // Will check the intersection of the permissions
  /** null = unrestricted; [] = no env access; array = restricted to listed envs (null item = production). */
  allowedEnvironmentIds?: (string | null)[] | null;
  /** null = unrestricted; [] = no locale access; array = restricted to listed locales. */
  allowedLocales?: Locale[] | null;
  /** Public id (`clientId`) of the access key of an OAuth2 session. */
  accessKeyId?: string;
  /** True for the shared read-only demo account. */
  isDemo?: boolean;
};

export type Session = {
  session: SessionDataApi;
  user: User;
  organization?: Organization | null;
  project?: Project | null;
  environment?: EnvironmentAPI | null;
  id?: Types.ObjectId;
  permissions: Permission[];
  roles: Roles[];
  authType: 'session' | 'oauth2' | null;
  locale?: Locale;
  allowedEnvironmentIds?: (string | null)[] | null;
  allowedLocales?: Locale[] | null;
  /** True for the shared read-only demo account. */
  isDemo?: boolean;
  /** Public id (`clientId`) of the access key of an OAuth2 session. */
  accessKeyId?: string;
};

export type SessionAPI = ObjectIdToString<Session>;

export type SessionSchema = RenameId<SessionData>;
export type SessionModelType = Model<Session>;
