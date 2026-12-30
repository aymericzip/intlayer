import { affiliateErrors } from './affiliate.errors';
import { authErrors } from './auth.errors';
import { billingErrors } from './billing.errors';
import { blogErrors } from './blog.errors';
import { commonErrors } from './common.errors';
import { databaseErrors } from './database.errors';
import { deletedItemErrors } from './deletedItem.errors';
import { dictionaryErrors } from './dictionary.errors';
import type { ErrorCode } from './errorCodes.types';
import { experimentErrors } from './experiment.errors';
import { flagErrors } from './flag.errors';
import { funnelErrors } from './funnel.errors';
import { gitErrors } from './git.errors';
import { glossaryErrors } from './glossary.errors';
import { organizationErrors } from './organization.errors';
import { projectErrors } from './project.errors';
import { scanErrors } from './scan.errors';
import { tagErrors } from './tag.errors';
import { userErrors } from './user.errors';

export type { ErrorCode } from './errorCodes.types';

/**
 * Aggregated map of every backend error code, merged from the per-domain
 * `*.errors.ts` files. Each entry carries a localized title/message and an
 * HTTP status code.
 */
export const errorData = {
  ...userErrors,
  ...authErrors,
  ...organizationErrors,
  ...projectErrors,
  ...dictionaryErrors,
  ...billingErrors,
  ...tagErrors,
  ...glossaryErrors,
  ...flagErrors,
  ...experimentErrors,
  ...funnelErrors,
  ...gitErrors,
  ...affiliateErrors,
  ...blogErrors,
  ...scanErrors,
  ...databaseErrors,
  ...deletedItemErrors,
  ...commonErrors,
} satisfies Record<string, ErrorCode>;

export type ErrorCodes = keyof typeof errorData;
