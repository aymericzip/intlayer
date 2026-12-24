import { FormAutoSizedTextArea, FormInput } from '@intlayer/design-system/form';
import type { FC } from 'react';
import { useIntlayer } from 'react-intlayer';

interface SAMLConfigFormProps {
  isOrganizationAdmin: boolean;
}

export const SAMLConfigForm: FC<SAMLConfigFormProps> = ({
  isOrganizationAdmin,
}) => {
  const { samlConfig: samlConfigContent } = useIntlayer('sso-settings');

  return (
    <>
      <FormInput
        name="samlConfig.issuer"
        label={samlConfigContent.idpEntityIdLabel}
        placeholder={samlConfigContent.idpEntityIdPlaceholder.value}
        disabled={!isOrganizationAdmin}
      />
      <FormInput
        name="samlConfig.entryPoint"
        label={samlConfigContent.idpSSOUrlLabel}
        placeholder={samlConfigContent.idpSSOUrlPlaceholder.value}
        disabled={!isOrganizationAdmin}
      />
      <FormAutoSizedTextArea
        name="samlConfig.cert"
        label={samlConfigContent.idpCertificateLabel}
        placeholder={samlConfigContent.idpCertificatePlaceholder.value}
        rows={10}
        disabled={!isOrganizationAdmin}
      />
    </>
  );
};
