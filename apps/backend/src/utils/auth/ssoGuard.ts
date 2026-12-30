import { logger } from '@logger';
import { getOrganizationById } from '@services/organization.service';
import { errorData } from '@utils/errors/errorCodes';
import { getPlanDetails } from '@utils/plan';
import { APIError } from 'better-auth/api';

/** better-auth endpoint that adds an SSO provider to an organization. */
const SSO_REGISTRATION_PATH = '/sso/register';

/**
 * Refuses a new SSO provider when the plan of its organization has no SSO.
 * Providers already registered keep working, and self-hosted instances are not
 * limited.
 *
 * @param path - The better-auth endpoint path.
 * @param body - The request body, holding the organization.
 * @throws APIError `402 PLAN_SSO_REQUIRED`.
 */
export const assertSSOAllowedForAuthPath = async (
  path: string,
  body: unknown
): Promise<void> => {
  if (path !== SSO_REGISTRATION_PATH) return;

  const organizationId = (body as { organizationId?: unknown } | undefined)
    ?.organizationId;
  const organization =
    typeof organizationId === 'string'
      ? await getOrganizationById(organizationId)
      : null;

  if (getPlanDetails(organization?.plan).hasSSO) return;

  const { title, message } = errorData.PLAN_SSO_REQUIRED;

  logger.info('PLAN_SSO_REQUIRED', { organizationId });

  // `title` is what the dashboard's global toast shows as its heading
  throw new APIError('PAYMENT_REQUIRED', {
    code: 'PLAN_SSO_REQUIRED',
    title: title.en,
    message: message.en,
  });
};
