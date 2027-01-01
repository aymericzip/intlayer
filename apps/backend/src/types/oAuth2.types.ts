import type { Token } from '@node-oauth/oauth2-server';
import type { OrganizationAPI } from './organization.types';
import type {
  OAuth2Access,
  ProjectAPI,
  ProjectDocument,
} from './project.types';
import type { UserAPI } from './user.types';

export type OAuth2Token = Token & {
  organization: OrganizationAPI;
  project: ProjectAPI;
  user: UserAPI;
};

/** Token read from the database, with the access key that issued it. */
export type AuthenticatedOAuth2Token = OAuth2Token & {
  oAuth2Access: OAuth2Access;
  projectDocument: ProjectDocument;
};
