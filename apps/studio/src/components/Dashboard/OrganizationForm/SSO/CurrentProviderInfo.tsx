import { Button } from '@intlayer/design-system/button';
import { Container } from '@intlayer/design-system/container';
import { H4 } from '@intlayer/design-system/headers';
import { Trash2 } from 'lucide-react';
import { type FC, useState } from 'react';
import { useIntlayer } from 'react-intlayer';
import { ConfirmModal } from '#components/ConfirmModal/ConfirmModal';

interface CurrentProviderInfoProps {
  existingProvider: any;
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
  const { removeSSOProvider } = useIntlayer('sso-settings');
  const [isRemovalModalOpen, setIsRemovalModalOpen] = useState(false);

  return (
    <Container
      border
      borderColor="text"
      className="mt-4 bg-card p-4"
      roundedSize="2xl"
    >
      <div className="flex items-center justify-between">
        <div>
          <H4 className="mb-1">Current SSO Provider</H4>
          <p className="dark:text-neutral-dark text-sm text-neutral">
            <strong>Type:</strong>{' '}
            {existingProviderType === 'saml' ? 'SAML 2.0' : 'OIDC'}
            <br />
            <strong>Domain:</strong> {existingProvider.domain}
            <br />
            <strong>Provider ID:</strong> {existingProvider.providerId}
          </p>
        </div>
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
      </div>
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
    </Container>
  );
};
