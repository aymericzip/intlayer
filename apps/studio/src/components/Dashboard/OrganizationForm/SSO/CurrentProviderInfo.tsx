import { Button } from '@intlayer/design-system/button';
import { ConfirmModal } from '@intlayer/design-system/confirm-modal';
import { Trash2 } from '@intlayer/design-system/icons';
import { type FC, useState } from 'react';
import { useIntlayer } from 'react-intlayer';
import { SettingsActions, SettingsDetail } from '../../SettingsSectionLayout';
import type { SSOProvider } from './SSOSettings';

interface CurrentProviderInfoProps {
  existingProvider: SSOProvider;
  existingProviderType: string;
  isOrganizationAdmin: boolean;
  handleDeleteProvider: () => void;
  isPendingDelete: boolean;
}

export const CurrentProviderInfo: FC<CurrentProviderInfoProps> = ({
  existingProvider,
  existingProviderType,
  isOrganizationAdmin,
  handleDeleteProvider,
  isPendingDelete,
}) => {
  const {
    removeSSOProvider,
    providerTypeLabel,
    providerTypeOptions,
    providerIdLabel,
    domainsLabel,
  } = useIntlayer('sso-settings');
  const [isRemovalModalOpen, setIsRemovalModalOpen] = useState(false);

  return (
    <div className="flex flex-col gap-4">
      <dl className="divide-y divide-neutral/20">
        <SettingsDetail label={providerTypeLabel}>
          {existingProviderType === 'saml'
            ? providerTypeOptions.saml
            : providerTypeOptions.oidc}
        </SettingsDetail>
        <SettingsDetail label={domainsLabel}>
          <bdi dir="ltr">{existingProvider.domain}</bdi>
        </SettingsDetail>
        <SettingsDetail label={providerIdLabel}>
          <bdi dir="ltr">{existingProvider.providerId}</bdi>
        </SettingsDetail>
      </dl>
      <SettingsActions>
        <Button
          variant="outline"
          color="error"
          Icon={Trash2}
          onClick={() => setIsRemovalModalOpen(true)}
          disabled={!isOrganizationAdmin}
          label={removeSSOProvider.label.value}
        >
          {removeSSOProvider.text}
        </Button>
      </SettingsActions>
      <ConfirmModal
        isOpen={isRemovalModalOpen}
        onClose={() => setIsRemovalModalOpen(false)}
        onConfirm={handleDeleteProvider}
        title={removeSSOProvider.label}
        description={removeSSOProvider.description}
        confirmLabel={removeSSOProvider.text.value}
        isDestructive
        isSensitive
        isLoading={isPendingDelete}
      />
    </div>
  );
};
