import { useListAccounts } from '@intlayer/design-system/api';

/** Provider id better-auth gives to the email and password account. */
const CREDENTIAL_PROVIDER_ID = 'credential';

/**
 * Whether the signed-in user has a password, `undefined` while loading.
 * An account created with GitHub or Google has none until one is set. When
 * the list cannot be read, a password is assumed.
 */
export const useHasPassword = (): boolean | undefined => {
  const { data, isPending } = useListAccounts();

  if (isPending) return undefined;

  return (
    data?.data?.some(
      ({ providerId }) => providerId === CREDENTIAL_PROVIDER_ID
    ) ?? true
  );
};
