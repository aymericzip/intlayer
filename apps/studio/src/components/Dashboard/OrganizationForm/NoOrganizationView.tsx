import { Button } from '@intlayer/design-system/button';
import { Building2, Plus } from 'lucide-react';
import type { FC } from 'react';
import { useIntlayer } from 'react-intlayer';
import { EmptyState } from '#components/EmptyState/EmptyState';

type NoOrganizationViewProps = {
  onClickCreateOrganization: () => void;
};

export const NoOrganizationView: FC<NoOrganizationViewProps> = ({
  onClickCreateOrganization,
}) => {
  const {
    createOrganizationButton,
    createOrganizationTitle,
    createOrganizationDescription,
  } = useIntlayer('organization-form');

  return (
    <EmptyState
      Icon={Building2}
      title={createOrganizationTitle}
      description={createOrganizationDescription}
    >
      <Button
        color="text"
        label={createOrganizationButton.ariaLabel.value}
        isFullWidth={false}
        variant="outline"
        onClick={onClickCreateOrganization}
        Icon={Plus}
      >
        {createOrganizationButton.text}
      </Button>
    </EmptyState>
  );
};
