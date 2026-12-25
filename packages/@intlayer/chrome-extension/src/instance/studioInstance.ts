import { Backend_Origin, Studio_Origin } from '@intlayer/design-system/routes';
import { requestSiteAccess } from '../popup/siteAccess';

/** Intlayer Studio deployment the extension signs in to. */
export type StudioInstance = {
  /** Origin of the dashboard. */
  studioUrl: string;
  /** Origin of its API. */
  backendUrl: string;
};

/** Hosted Intlayer Studio. */
export const CLOUD_INSTANCE: StudioInstance = {
  studioUrl: Studio_Origin,
  backendUrl: Backend_Origin,
};

const STORAGE_KEY = 'intlayer-studio-instance';

/** Origin of an HTTP(S) URL typed by the user, or `null` when invalid. */
export const normalizeInstanceUrl = (value: string): string | null => {
  try {
    const { protocol, origin } = new URL(value.trim());

    return protocol === 'https:' || protocol === 'http:' ? origin : null;
  } catch {
    return null;
  }
};

/** Whether the instance is the hosted one. */
export const isCloudInstance = ({ backendUrl }: StudioInstance): boolean =>
  backendUrl === CLOUD_INSTANCE.backendUrl;

/** Instance saved by the user, the hosted one by default. */
export const readStudioInstance = (): StudioInstance => {
  try {
    const stored = JSON.parse(
      localStorage.getItem(STORAGE_KEY) ?? 'null'
    ) as Partial<StudioInstance> | null;
    const studioUrl = normalizeInstanceUrl(stored?.studioUrl ?? '');
    const backendUrl = normalizeInstanceUrl(stored?.backendUrl ?? '');

    return studioUrl && backendUrl ? { studioUrl, backendUrl } : CLOUD_INSTANCE;
  } catch {
    return CLOUD_INSTANCE;
  }
};

/** Saves the instance for the next time the panel opens. */
export const saveStudioInstance = (instance: StudioInstance): void => {
  if (isCloudInstance(instance)) localStorage.removeItem(STORAGE_KEY);
  else localStorage.setItem(STORAGE_KEY, JSON.stringify(instance));
};

/** Why an instance could not be used. */
export type InstanceError = 'invalidUrl' | 'accessRefused' | 'unreachable';

/**
 * Asks for the access the extension needs to call a self-hosted backend with
 * the user's session, then checks that it answers. Must start inside a user
 * gesture, which the permission prompt requires.
 *
 * @returns The error, or `null` when the instance can be used.
 */
export const checkStudioInstance = async ({
  backendUrl,
}: StudioInstance): Promise<InstanceError | null> => {
  if (!(await requestSiteAccess(backendUrl))) return 'accessRefused';

  try {
    const response = await fetch(`${backendUrl}/health`, {
      cache: 'no-store',
      credentials: 'omit',
    });
    const health = (await response.json()) as { status?: string } | null;

    return response.ok && health?.status === 'ok' ? null : 'unreachable';
  } catch {
    return 'unreachable';
  }
};
