import { useRegisterTeamDevice, useSession } from '@intlayer/design-system/api';

/** Loaded on demand, to keep the SDK out of the bundle of the dashboard. */
const readDeviceSignature = async (): Promise<string | undefined> => {
  const { getDeviceSignature } = await import('@intlayer/analytics');

  return getDeviceSignature();
};

/**
 * Declares the device of the signed-in user, so that their own visits of the
 * sites of their projects leave the analytics. Sent on each load of the
 * dashboard: the network of the device can change.
 */
export const useTeamDevice = (): void => {
  const { session } = useSession();
  // The request of a server render would come from the address of the server.
  // The account of the demo is shared by every visitor
  const isEnabled =
    typeof window !== 'undefined' && Boolean(session) && !session?.isDemo;

  useRegisterTeamDevice(readDeviceSignature, { enabled: isEnabled });
};
