import { FormInput } from '@intlayer/design-system/form';
import type { FC } from 'react';
import { useIntlayer } from 'react-intlayer';

interface OIDCConfigFormProps {
  isOrganizationAdmin: boolean;
}

export const OIDCConfigForm: FC<OIDCConfigFormProps> = ({
  isOrganizationAdmin,
}) => {
  const { oidcConfig: oidcConfigContent } = useIntlayer('sso-settings');

  return (
    <>
      <FormInput
        name="oidcConfig.issuer"
        label={oidcConfigContent.issuerLabel}
        placeholder={oidcConfigContent.issuerPlaceholder.value}
        disabled={!isOrganizationAdmin}
      />
      <FormInput
        name="oidcConfig.clientId"
        label={oidcConfigContent.clientIdLabel}
        placeholder={oidcConfigContent.clientIdPlaceholder.value}
        disabled={!isOrganizationAdmin}
      />
      <FormInput
        name="oidcConfig.clientSecret"
        label={oidcConfigContent.clientSecretLabel}
        placeholder={oidcConfigContent.clientSecretPlaceholder.value}
        type="password"
        autoComplete="new-password"
        disabled={!isOrganizationAdmin}
      />
    </>
  );
};
