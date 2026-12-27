import type { Types } from 'mongoose';

/** Proof that a project may use the GitHub App on a repository. */
export type GitHubAppLink = {
  projectId: Types.ObjectId;
  /** `owner/repository`, in lower case. */
  repositoryFullName: string;
  /** Changes when the owner of the repository installs the app again. */
  installationId: number;
};
