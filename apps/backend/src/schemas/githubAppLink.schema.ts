import { model, Schema } from 'mongoose';
import type { GitHubAppLink } from '@/types/githubAppLink.types';

/**
 * Kept out of the project document: a client can write its `repository`, so
 * nothing in it proves an access.
 */
const githubAppLinkSchema = new Schema<GitHubAppLink>(
  {
    projectId: {
      type: Schema.Types.ObjectId,
      ref: 'Project',
      required: true,
      unique: true,
    },
    repositoryFullName: { type: String, required: true },
    installationId: { type: Number, required: true },
  },
  { timestamps: true }
);

export const GitHubAppLinkModel = model<GitHubAppLink>(
  'githubAppLink',
  githubAppLinkSchema
);
